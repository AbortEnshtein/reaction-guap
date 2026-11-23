module.exports = [
"[project]/src/components/ProgressBar.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ProgressBar",
    ()=>ProgressBar
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
;
function ProgressBar({ label, value, hint }) {
    const pct = value == null ? null : Math.min(100, Math.round(value * 100));
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex flex-col gap-1",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex justify-between text-sm",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: label
                    }, void 0, false, {
                        fileName: "[project]/src/components/ProgressBar.tsx",
                        lineNumber: 6,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "tabular-nums text-zinc-500",
                        children: hint ?? (pct == null ? "" : `${pct}%`)
                    }, void 0, false, {
                        fileName: "[project]/src/components/ProgressBar.tsx",
                        lineNumber: 7,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/ProgressBar.tsx",
                lineNumber: 5,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: `h-full bg-blue-600 transition-[width] ${pct == null ? "w-1/3 animate-pulse" : ""}`,
                    style: pct == null ? undefined : {
                        width: `${pct}%`
                    }
                }, void 0, false, {
                    fileName: "[project]/src/components/ProgressBar.tsx",
                    lineNumber: 10,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/ProgressBar.tsx",
                lineNumber: 9,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/ProgressBar.tsx",
        lineNumber: 4,
        columnNumber: 5
    }, this);
}
}),
"[project]/src/components/VideoUploader.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "VideoUploader",
    ()=>VideoUploader
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$chunkedUpload$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/chunkedUpload.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ProgressBar$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ProgressBar.tsx [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
// Должны совпадать с лимитами на бэкенде: фронт проверяет для удобства, бэк — для безопасности.
const MAX_SIZE_GB = 16;
const MAX_DURATION_H = 2;
function validate(file) {
    // У .mkv/.avi браузер иногда не знает MIME-тип — тогда проверяет сервер через ffprobe.
    if (file.type && !file.type.startsWith("video/")) return "Это не видеофайл";
    if (file.size > MAX_SIZE_GB * 1024 ** 3) return `Файл больше ${MAX_SIZE_GB} ГБ`;
    return null;
}
function formatSize(bytes) {
    if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} ГБ`;
    if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} МБ`;
    return `${Math.ceil(bytes / 1024)} КБ`;
}
function formatDuration(sec) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor(sec % 3600 / 60);
    const s = Math.floor(sec % 60);
    return h ? `${h} ч ${m} мин` : `${m}:${s.toString().padStart(2, "0")}`;
}
function VideoUploader() {
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRouter"])();
    const [file, setFile] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [title, setTitle] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [fileError, setFileError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [duration, setDuration] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [previewFailed, setPreviewFailed] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [dragOver, setDragOver] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [phase, setPhase] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({
        kind: "idle"
    });
    const abortRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const previewUrl = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>file ? URL.createObjectURL(file) : null, [
        file
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        return ()=>{
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [
        previewUrl
    ]);
    // Уходим со страницы посреди загрузки — отменяем запросы.
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>()=>abortRef.current?.abort(), []);
    const busy = phase.kind === "uploading";
    function pick(f) {
        if (!f || busy) return;
        setFileError(validate(f));
        setFile(f);
        setDuration(null);
        setPreviewFailed(false);
        setTitle((t)=>t || f.name.replace(/\.[^.]+$/, ""));
        setPhase({
            kind: "idle"
        });
    }
    function onMetadata(e) {
        const sec = e.currentTarget.duration;
        if (!Number.isFinite(sec)) return;
        setDuration(sec);
        if (sec > MAX_DURATION_H * 3600) setFileError(`Видео длиннее ${MAX_DURATION_H} ч`);
    }
    async function submit(e) {
        e.preventDefault();
        if (!file || fileError || busy) return;
        const ctrl = new AbortController();
        abortRef.current = ctrl;
        setPhase({
            kind: "uploading",
            progress: 0
        });
        try {
            const videoId = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$chunkedUpload$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["uploadFile"])(file, title.trim(), {
                onProgress: (progress)=>setPhase((p)=>({
                            ...p,
                            kind: "uploading",
                            progress
                        })),
                onResumed: (resumedFrom)=>setPhase((p)=>({
                            ...p,
                            kind: "uploading",
                            progress: resumedFrom,
                            resumedFrom
                        }))
            }, ctrl.signal);
            router.push(`/videos/${videoId}`);
        } catch (err) {
            if (err instanceof DOMException && err.name === "AbortError") return setPhase({
                kind: "idle"
            });
            setPhase({
                kind: "error",
                message: err instanceof Error ? err.message : "Неизвестная ошибка"
            });
        } finally{
            abortRef.current = null;
        }
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
        onSubmit: submit,
        className: "flex flex-col gap-4",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                onDragOver: (e)=>{
                    e.preventDefault();
                    setDragOver(true);
                },
                onDragLeave: ()=>setDragOver(false),
                onDrop: (e)=>{
                    e.preventDefault();
                    setDragOver(false);
                    pick(e.dataTransfer.files[0]);
                },
                className: `flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-8 text-center transition-colors ${dragOver ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30" : "border-zinc-300 hover:border-zinc-400 dark:border-zinc-700"} ${busy ? "pointer-events-none opacity-60" : ""}`,
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        type: "file",
                        accept: "video/*,.mkv,.avi,.mov",
                        className: "sr-only",
                        disabled: busy,
                        onChange: (e)=>{
                            pick(e.target.files?.[0]);
                            e.target.value = ""; // чтобы можно было выбрать тот же файл повторно
                        }
                    }, void 0, false, {
                        fileName: "[project]/src/components/VideoUploader.tsx",
                        lineNumber: 121,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "font-medium",
                        children: file ? "Выбрать другой файл" : "Перетащите видео сюда"
                    }, void 0, false, {
                        fileName: "[project]/src/components/VideoUploader.tsx",
                        lineNumber: 131,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "text-sm text-zinc-500",
                        children: [
                            "или нажмите, чтобы выбрать · до ",
                            MAX_SIZE_GB,
                            " ГБ и ",
                            MAX_DURATION_H,
                            " ч"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/VideoUploader.tsx",
                        lineNumber: 132,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/VideoUploader.tsx",
                lineNumber: 104,
                columnNumber: 7
            }, this),
            file && previewUrl && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    previewFailed ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "rounded-lg bg-zinc-100 p-4 text-sm text-zinc-500 dark:bg-zinc-900",
                        children: "Браузер не умеет показывать этот формат — ничего страшного, сервер его перекодирует."
                    }, void 0, false, {
                        fileName: "[project]/src/components/VideoUploader.tsx",
                        lineNumber: 140,
                        columnNumber: 13
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("video", {
                        src: previewUrl,
                        controls: true,
                        preload: "metadata",
                        onLoadedMetadata: onMetadata,
                        onError: ()=>setPreviewFailed(true),
                        className: "max-h-80 w-full rounded-lg bg-black"
                    }, previewUrl, false, {
                        fileName: "[project]/src/components/VideoUploader.tsx",
                        lineNumber: 144,
                        columnNumber: 13
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm text-zinc-500",
                        children: [
                            file.name,
                            " · ",
                            formatSize(file.size),
                            duration != null && ` · ${formatDuration(duration)}`
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/VideoUploader.tsx",
                        lineNumber: 154,
                        columnNumber: 11
                    }, this),
                    fileError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm text-red-600",
                        children: fileError
                    }, void 0, false, {
                        fileName: "[project]/src/components/VideoUploader.tsx",
                        lineNumber: 158,
                        columnNumber: 25
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        type: "text",
                        value: title,
                        onChange: (e)=>setTitle(e.target.value),
                        placeholder: "Название",
                        maxLength: 200,
                        required: true,
                        disabled: busy,
                        className: "rounded-lg border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700"
                    }, void 0, false, {
                        fileName: "[project]/src/components/VideoUploader.tsx",
                        lineNumber: 160,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex gap-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "submit",
                                disabled: busy || !!fileError || !title.trim(),
                                className: "rounded-lg bg-zinc-900 px-5 py-2 font-medium text-white disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-900",
                                children: "Загрузить"
                            }, void 0, false, {
                                fileName: "[project]/src/components/VideoUploader.tsx",
                                lineNumber: 172,
                                columnNumber: 13
                            }, this),
                            busy && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>abortRef.current?.abort(),
                                className: "rounded-lg border border-zinc-300 px-5 py-2 dark:border-zinc-700",
                                children: "Пауза"
                            }, void 0, false, {
                                fileName: "[project]/src/components/VideoUploader.tsx",
                                lineNumber: 180,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/VideoUploader.tsx",
                        lineNumber: 171,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/VideoUploader.tsx",
                lineNumber: 138,
                columnNumber: 9
            }, this),
            phase.kind === "uploading" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ProgressBar$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ProgressBar"], {
                label: phase.resumedFrom ? `Докачка (уже было ${Math.round(phase.resumedFrom * 100)}%)` : "Загрузка",
                value: phase.progress
            }, void 0, false, {
                fileName: "[project]/src/components/VideoUploader.tsx",
                lineNumber: 193,
                columnNumber: 9
            }, this),
            phase.kind === "error" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300",
                children: [
                    phase.message,
                    ". Нажмите «Загрузить» ещё раз — загрузка продолжится с места обрыва."
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/VideoUploader.tsx",
                lineNumber: 200,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/VideoUploader.tsx",
        lineNumber: 103,
        columnNumber: 5
    }, this);
}
}),
"[project]/src/lib/api.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Контракт с бэкендом (FastAPI). Фронт ходит на /api/*, Next проксирует в FastAPI.
// Все эндпоинты требуют cookie "session" (иначе 401).
//
// ── Загрузка частями ─────────────────────────────────────────────────────────
// POST /uploads                      JSON {filename, size, content_type}
//   -> 201 UploadInfo                 413 — файл слишком большой
// GET  /uploads/{upload_id}
//   -> 200 UploadInfo                 404 — нет такой загрузки / чужая
// PUT  /uploads/{upload_id}/chunks/{index}   тело = сырые байты куска
//   -> 204                            409 — размер куска не тот
// POST /uploads/{upload_id}/complete JSON {title}
//   -> 201 {video_id}                 409 — пришли не все куски
//
// ── Видео ───────────────────────────────────────────────────────────────────
// GET  /videos/{video_id}  -> 200 VideoOut   (автор видит только своё)
__turbopack_context__.s([
    "ApiError",
    ()=>ApiError,
    "FINAL_STATUSES",
    ()=>FINAL_STATUSES,
    "api",
    ()=>api,
    "putChunk",
    ()=>putChunk
]);
const FINAL_STATUSES = [
    "approved",
    "rejected",
    "failed"
];
class ApiError extends Error {
    status;
    constructor(status, message){
        super(message), this.status = status;
    }
}
function errorText(status, body) {
    try {
        const detail = JSON.parse(body)?.detail;
        if (typeof detail === "string") return detail;
    } catch  {}
    if (status === 401) return "Нужно войти в аккаунт";
    if (status === 413) return "Файл слишком большой";
    return `Ошибка сервера (HTTP ${status})`;
}
async function request(path, init = {}) {
    let res;
    try {
        res = await fetch(`/api${path}`, {
            credentials: "include",
            cache: "no-store",
            ...init
        });
    } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") throw e;
        throw new ApiError(0, "Сервер недоступен");
    }
    if (!res.ok) throw new ApiError(res.status, errorText(res.status, await res.text()));
    return res.status === 204 ? undefined : res.json();
}
const json = (body)=>({
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    });
const api = {
    createUpload: (file)=>request("/uploads", json({
            filename: file.name,
            size: file.size,
            content_type: file.type
        })),
    getUpload: (uploadId)=>request(`/uploads/${uploadId}`),
    completeUpload: (uploadId, title)=>request(`/uploads/${uploadId}/complete`, json({
            title
        })),
    getVideo: (videoId, signal)=>request(`/videos/${videoId}`, {
            signal
        })
};
function putChunk(uploadId, index, blob, onProgress, signal) {
    return new Promise((resolve, reject)=>{
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", `/api/uploads/${uploadId}/chunks/${index}`);
        xhr.withCredentials = true;
        xhr.setRequestHeader("Content-Type", "application/octet-stream");
        xhr.upload.onprogress = (e)=>onProgress(e.loaded);
        xhr.onload = ()=>xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new ApiError(xhr.status, errorText(xhr.status, xhr.responseText)));
        xhr.onerror = ()=>reject(new ApiError(0, "Сервер недоступен"));
        xhr.onabort = ()=>reject(new DOMException("Отменено", "AbortError"));
        signal.addEventListener("abort", ()=>xhr.abort(), {
            once: true
        });
        xhr.send(blob);
    });
}
}),
"[project]/src/lib/chunkedUpload.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "uploadFile",
    ()=>uploadFile
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/api.ts [app-ssr] (ecmascript)");
;
const PARALLEL = 3; // сколько кусков отправляем одновременно
const MAX_ATTEMPTS = 5; // попыток на один кусок
// Чтобы после перезагрузки страницы докачать тот же файл, помним upload_id.
// Ключ — "отпечаток" файла: имя + размер + дата изменения.
const fingerprint = (f)=>`upload:${f.name}:${f.size}:${f.lastModified}`;
function remember(file, uploadId) {
    try {
        if (uploadId) localStorage.setItem(fingerprint(file), uploadId);
        else localStorage.removeItem(fingerprint(file));
    } catch  {}
}
function recall(file) {
    try {
        return localStorage.getItem(fingerprint(file));
    } catch  {
        return null;
    }
}
const sleep = (ms, signal)=>new Promise((resolve, reject)=>{
        const t = setTimeout(resolve, ms);
        signal.addEventListener("abort", ()=>{
            clearTimeout(t);
            reject(new DOMException("Отменено", "AbortError"));
        });
    });
// 4xx (кроме 408/429) — повторять бессмысленно: сервер сказал «нет».
const retryable = (e)=>e instanceof __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiError"] && (e.status === 0 || e.status >= 500 || e.status === 408 || e.status === 429);
async function startOrResume(file) {
    const saved = recall(file);
    if (saved) {
        try {
            return await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["api"].getUpload(saved);
        } catch (e) {
            if (!(e instanceof __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiError"] && e.status === 404)) throw e;
            remember(file, null); // сервер уже забыл эту загрузку — начинаем заново
        }
    }
    const info = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["api"].createUpload(file);
    remember(file, info.upload_id);
    return info;
}
async function uploadFile(file, title, { onProgress, onResumed }, outerSignal) {
    const stopAll = new AbortController();
    outerSignal.addEventListener("abort", ()=>stopAll.abort(), {
        once: true
    });
    const signal = stopAll.signal;
    const info = await startOrResume(file);
    const { upload_id, chunk_size, total_chunks } = info;
    const chunkBytes = (i)=>Math.min(chunk_size, file.size - i * chunk_size);
    const done = new Set(info.received);
    let doneBytes = [
        ...done
    ].reduce((sum, i)=>sum + chunkBytes(i), 0);
    const inFlight = new Map(); // index -> отправлено байт
    if (done.size > 0) onResumed?.(doneBytes / file.size);
    const report = ()=>{
        let sent = doneBytes;
        for (const b of inFlight.values())sent += b;
        onProgress(file.size ? sent / file.size : 1);
    };
    report();
    const queue = Array.from({
        length: total_chunks
    }, (_, i)=>i).filter((i)=>!done.has(i));
    async function sendOne(i) {
        const blob = file.slice(i * chunk_size, i * chunk_size + chunkBytes(i));
        for(let attempt = 1;; attempt++){
            try {
                await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["putChunk"])(upload_id, i, blob, (b)=>(inFlight.set(i, b), report()), signal);
                inFlight.delete(i);
                doneBytes += blob.size;
                report();
                return;
            } catch (e) {
                inFlight.delete(i);
                if (!retryable(e) || attempt >= MAX_ATTEMPTS) throw e;
                await sleep(1000 * 2 ** (attempt - 1), signal); // 1, 2, 4, 8 с
            }
        }
    }
    // PARALLEL "рабочих" по очереди забирают куски из общего списка.
    // Если один упал окончательно — останавливаем остальных.
    const workers = Array.from({
        length: Math.min(PARALLEL, queue.length)
    }, async ()=>{
        for(let i = queue.shift(); i !== undefined; i = queue.shift())await sendOne(i);
    });
    try {
        await Promise.all(workers);
    } catch (e) {
        stopAll.abort();
        throw e;
    }
    const { video_id } = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["api"].completeUpload(upload_id, title);
    remember(file, null);
    return video_id;
}
}),
];

//# sourceMappingURL=src_1y8vl5i8-ierf._.js.map