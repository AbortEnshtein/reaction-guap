import json
import subprocess
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path

FRAME_FPS = 5  
FRAME_EVERY_SEC = 2  
SCENE_THRESHOLD = 0.3 
FRAME_MAX_SIDE = 640  
AUDIO_RATE = 16_000

class ProbeError(Exception):
    pass

class FfmpegError(Exception):
    pass

def extract_frames(
    src: Path, dst: Path, duration: float, on_progress: Callable[[float], None]
) -> None:
    select = (
        "isnan(prev_selected_t)"
        f"+gte(t-prev_selected_t\\,{FRAME_EVERY_SEC})"
        f"+gt(scene\\,{SCENE_THRESHOLD})"
    )
    vf = ",".join([
        f"fps={FRAME_FPS}",
        f"scale={FRAME_MAX_SIDE}:{FRAME_MAX_SIDE}:force_original_aspect_ratio=decrease",
        f"select={select}",
    ])
    _run_ffmpeg(
        [
            "-i", str(src), "-an",
            "-vf", vf,
            "-fps_mode", "vfr", "-frame_pts", "1", "-q:v", "4",
            str(dst / "%d.jpg"),
        ],
        duration,
        on_progress,
    )

def extract_audio(
    src: Path, dst: Path, duration: float, on_progress: Callable[[float], None]
) -> None:
    _run_ffmpeg(
        [
            "-i", str(src),
            "-map", "0:a:0",
            "-ac", "1", "-ar", str(AUDIO_RATE),
            "-c:a", "pcm_s16le",
            "-y", str(dst),
        ],
        duration,
        on_progress,
    )
    
def _run_ffmpeg(
    args: list[str], duration: float, on_progress: Callable[[float], None]
) -> None:
    cmd = [
        "ffmpeg", "-nostdin", "-loglevel", "error",
        "-progress", "pipe:1", "-nostats",
        *args,
    ]
    with subprocess.Popen(
        cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True
    ) as proc:
        try:
            for line in proc.stdout:
                key, _, value = line.strip().partition("=")
                if key == "out_time_us" and value.isdigit():
                    on_progress(min(int(value) / 1_000_000 / duration, 1.0))
        except BaseException:
            proc.kill()
            raise
        stderr = proc.stderr.read()
    if proc.returncode != 0:
        raise FfmpegError(stderr.strip()[-500:])
    on_progress(1.0)
    
@dataclass
class ProbeResult:
    duration: float
    width: int
    height: int
    video_codec: str
    has_audio: bool


def list_frames(dst: Path) -> list[tuple[float, Path]]:
    return sorted((int(p.stem) / FRAME_FPS, p) for p in dst.glob("*.jpg"))

def probe(path: Path) -> ProbeResult:
    try:
        result = subprocess.run(
            ["ffprobe", "-v", "error", "-print_format", "json",
             "-show_format", "-show_streams", str(path)],
            capture_output=True, text=True, timeout=30, check=True,
        )
    except subprocess.CalledProcessError:
        raise ProbeError("Файл повреждён или это не видео")
    except subprocess.TimeoutExpired:
        raise ProbeError("Не удалось прочитать файл")

    data = json.loads(result.stdout)
    streams = data.get("streams", [])

    video = next(
        (s for s in streams
         if s.get("codec_type") == "video"
         and not s.get("disposition", {}).get("attached_pic")),
        None,
    )
    if video is None:
        raise ProbeError("В файле нет видеодорожки")
    duration = float(data.get("format", {}).get("duration", 0))
    if duration <= 0:
        raise ProbeError("Не удалось определить длительность")
    
    return ProbeResult(
        duration=duration,
        width=int(video["width"]),
        height=int(video["height"]),
        video_codec=video["codec_name"],
        has_audio=any(s.get("codec_type") == "audio" for s in streams),
    )