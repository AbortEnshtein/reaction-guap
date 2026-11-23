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
"[project]/src/components/VideoStatusCard.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "VideoStatusCard",
    ()=>VideoStatusCard
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/api.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ProgressBar$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ProgressBar.tsx [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
const POLL_MS = 2000;
const STATUS = {
    uploaded: {
        text: "В очереди",
        cls: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
    },
    processing: {
        text: "Проверяется",
        cls: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300"
    },
    needs_review: {
        text: "У модератора",
        cls: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
        note: "Автоматическая проверка не уверена — видео посмотрит человек. Обычно это недолго."
    },
    approved: {
        text: "Опубликовано",
        cls: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
    },
    rejected: {
        text: "Отклонено",
        cls: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300"
    },
    failed: {
        text: "Ошибка обработки",
        cls: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
        note: "Что-то пошло не так на нашей стороне. Попробуйте загрузить видео ещё раз."
    }
};
function VideoStatusCard() {
    const { id } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useParams"])();
    const [video, setVideo] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const ctrl = new AbortController();
        let timer;
        const tick = async ()=>{
            try {
                const v = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["api"].getVideo(id, ctrl.signal);
                setVideo(v);
                setError(null);
                if (__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["FINAL_STATUSES"].includes(v.status)) return; // дальше опрашивать незачем
            } catch (e) {
                if (ctrl.signal.aborted) return;
                if (e instanceof __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ApiError"] && (e.status === 404 || e.status === 401)) {
                    return setError(e.status === 404 ? "Видео не найдено" : e.message);
                }
                setError(e instanceof Error ? e.message : "Ошибка"); // сеть моргнула — пробуем дальше
            }
            timer = setTimeout(tick, POLL_MS);
        };
        tick();
        return ()=>{
            ctrl.abort();
            clearTimeout(timer);
        };
    }, [
        id
    ]);
    if (!video) {
        return error ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
            className: "text-red-600",
            children: error
        }, void 0, false, {
            fileName: "[project]/src/components/VideoStatusCard.tsx",
            lineNumber: 64,
            columnNumber: 20
        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
            className: "text-zinc-500",
            children: "Загрузка…"
        }, void 0, false, {
            fileName: "[project]/src/components/VideoStatusCard.tsx",
            lineNumber: 64,
            columnNumber: 62
        }, this);
    }
    const s = STATUS[video.status] ?? {
        text: video.status,
        cls: "bg-zinc-100"
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex flex-col gap-4",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-wrap items-center gap-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                        className: "text-2xl font-semibold",
                        children: video.title
                    }, void 0, false, {
                        fileName: "[project]/src/components/VideoStatusCard.tsx",
                        lineNumber: 71,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: `rounded-full px-3 py-1 text-sm font-medium ${s.cls}`,
                        children: s.text
                    }, void 0, false, {
                        fileName: "[project]/src/components/VideoStatusCard.tsx",
                        lineNumber: 72,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/VideoStatusCard.tsx",
                lineNumber: 70,
                columnNumber: 7
            }, this),
            video.status === "processing" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ProgressBar$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ProgressBar"], {
                label: video.step ?? "Обработка",
                value: video.progress == null ? null : video.progress / 100
            }, void 0, false, {
                fileName: "[project]/src/components/VideoStatusCard.tsx",
                lineNumber: 76,
                columnNumber: 9
            }, this),
            video.status === "uploaded" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ProgressBar$2e$tsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["ProgressBar"], {
                label: "Ждёт свободного обработчика",
                value: null
            }, void 0, false, {
                fileName: "[project]/src/components/VideoStatusCard.tsx",
                lineNumber: 81,
                columnNumber: 39
            }, this),
            s.note && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-sm text-zinc-500",
                children: s.note
            }, void 0, false, {
                fileName: "[project]/src/components/VideoStatusCard.tsx",
                lineNumber: 83,
                columnNumber: 18
            }, this),
            video.status === "rejected" && video.reject_reason && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300",
                children: [
                    "Причина: ",
                    video.reject_reason
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/VideoStatusCard.tsx",
                lineNumber: 85,
                columnNumber: 9
            }, this),
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-sm text-amber-600",
                children: [
                    "Связь с сервером прерывается: ",
                    error
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/VideoStatusCard.tsx",
                lineNumber: 89,
                columnNumber: 17
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                href: "/",
                className: "text-sm text-blue-600 hover:underline",
                children: "← Загрузить ещё"
            }, void 0, false, {
                fileName: "[project]/src/components/VideoStatusCard.tsx",
                lineNumber: 91,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/VideoStatusCard.tsx",
        lineNumber: 69,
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
];

//# sourceMappingURL=src_0453-maolbfe7._.js.map