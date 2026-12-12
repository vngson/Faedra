'use client';
import { useState, useRef, useEffect, createContext, useContext, Fragment, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { courses, localDate, calculateStats, newAttemptId, profileLabel, learningLevelLabel, availableLevels } from '../learning';
import type { Profile, ContentEntity } from '../lib/types';
import Select, { SelectProvider, initControls, syncControls } from './select';
import icon from './icon';
import Study4Tutor from './study4-tutor';
import {browserTitle,screenUrl} from '@faedra/navigation/browser';
import {currentScreen,navigateScreen,installScreenNavigation} from '@faedra/navigation/history';
import {ThemeToggle} from '@faedra/navigation/theme';
import {WorkspaceAvatar,WorkspaceTools} from '@faedra/navigation/tools';
import {integratedPath,resourcePaths} from '@faedra/navigation/paths';
const integrated=process.env.NEXT_PUBLIC_FAEDRA_INTEGRATED==='1';
const routeUrl=(route:string)=>screenUrl('aucora',route,integrated);
const route=()=>currentScreen('aucora',integrated);
const go=(screen:string)=>navigateScreen('aucora',screen,integrated);
const appPath=(path:string)=>integratedPath(path,'/aucora',integrated);
const loginPath=integrated?'/auth/login?returnTo=%2Faucora':'/login';
const Dictionary = createContext<ReactNode>(null), AudioMessage = createContext('');
function DictionaryResult() { return <div id="dictionary-result" aria-live="polite">{useContext(Dictionary)}</div>; }
function AudioStatus() { const text = useContext(AudioMessage); return text ? <p className="audio-status" id="audio-status" role="status">{text}</p> : null; }
const escape = (value: unknown) => String(value ?? '');
const keyedNode = (node: ReactNode, key: number) => <Fragment key={key}>{node}</Fragment>;
const joinLines = (rows: ReactNode[]) => rows.map((row, i) => <Fragment key={i}>{i > 0 && <br />}{row}</Fragment>);
function dynamicAttributes(value: string) { return value === 'disabled' ? { disabled: true } : value === 'checked' ? { defaultChecked: true } : {}; }
type DomControl = HTMLElement & {
    value: string;
    name: string;
    type: string;
    disabled: boolean;
    files: FileList;
    options: HTMLOptionsCollection;
    selectedIndex: number;
    open: boolean;
};
export default function Aucora() {
    const [view, setView] = useState<ReactNode>(null), [dictionary, setDictionary] = useState<ReactNode>(null), [audioStatus, setAudioStatus] = useState(''), [secured, setSecured] = useState(false);
    const [shell, setShell] = useState({ route: 'home', code: 'EN', name: 'Tiếng Anh', goal: 'Giao tiếp & TOEIC', profile: 'Không gian của bạn' });
    const [navigationTarget, setNavigationTarget] = useState<HTMLElement | null>(null);
    const [toolsTarget, setToolsTarget] = useState<HTMLElement | null>(null);
    const [accountEmail, setAccountEmail] = useState<string | null>(null);
    const mainRef = useRef<HTMLElement>(null), dialogRef = useRef<HTMLDialogElement>(null);
    const activeRoute = ({ study4: 'resources', lesson: integrated ? 'resources' : 'home', path: integrated ? 'resources' : 'home', review: 'practice', library: 'resources', 'open-courses': 'resources' }[shell.route] || shell.route);
    useEffect(() => {
        navigationTarget?.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }, [activeRoute, navigationTarget]);
    useEffect(() => {
        if (integrated) {
            setNavigationTarget(document.getElementById('faedra-app-navigation'));
            setToolsTarget(document.getElementById('faedra-app-tools'));
        }
        const lifecycle = new AbortController();
        const listen = (target: EventTarget, event: string, handler: (event: any) => void) => target.addEventListener(event, handler, { signal: lifecycle.signal });
        const appendView = (extra: ReactNode) => setView(previous => <>{previous}{extra}</>);
        let catalog: ContentEntity, profiles: Profile[] = [], profileId: string, state: ContentEntity, units: ContentEntity[] = [], questions: ContentEntity[] = [], detail: ContentEntity = null, session: ContentEntity = null;
        let audioMap: Record<string, any> = {}, audioElement: HTMLAudioElement = null, libraryKind = 'lexemes';
        let currentTab = 'all', page = 0, libraryQuery = '', renderVersion = 0;
        let study4Course = null, study4Enabled = false;
        let openPart = 'all', openKind = 'all', openItems = [], openSpeed = 1;
        function openCourseView(groups) {
            const language = state.preferences.language, selected = groups.filter(g => g.items.some(r => r.language === language));
            const sourceItems = selected.flatMap(g => g.items.filter(r => r.language === language).map(r => ({ ...r, author: g.author })));
            if (openPart !== 'all' && !sourceItems.some(r => String(r.part) === openPart))
                openPart = 'all';
            const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd');
            openItems = sourceItems;
            const rows = sourceItems.filter(r => (openPart === 'all' || r.part === Number(openPart)) && (openKind === 'all' || r.kind === openKind) && norm(r.title).includes(norm(libraryQuery)));
            const parts = [...new Set(sourceItems.map(r => r.part))].sort(), hasRecordings = sourceItems.some(r => r.kind === 'mp3');
            setView((<>{header("S\u00E1ch v\u00E0 b\u00E0i nghe", `${course().name} · ${sourceItems.filter(r => r.kind === "pdf").length} PDF · ${sourceItems.filter(r => r.kind === "mp3").length} bản thu`)}{learningLinks()}
 <section className="curriculum-intro"><h2>{language === "zh" ? "H\u1ECDc ti\u1EBFp v\u1EDBi Learning Chinese" : "Tra s\u00E2u ng\u1EEF ph\u00E1p v\u1EDBi Steven Brehe"}</h2><p>{language === "zh" ? "B\u1EAFt \u0111\u1EA7u \u1EDF Ph\u1EA7n 1: \u0111\u1ECDc ch\u01B0\u01A1ng Pinyin, nghe c\u00E1c nh\u00F3m \u00E2m, r\u1ED3i l\u00E0m Unit 1 v\u00E0 b\u00E0i ch\u1EEF H\u00E1n t\u01B0\u01A1ng \u1EE9ng. M\u1ED7i Unit c\u00F3 PDF v\u00E0 c\u00E1c b\u1EA3n thu theo s\u1ED1 m\u1EE5c; v\u00ED d\u1EE5 2.9 l\u00E0 m\u1EE5c 2.9 trong Unit 2. \u0110i l\u1EA7n l\u01B0\u1EE3t qua b\u1ED1n ph\u1EA7n." : "S\u00E1ch gi\u1EA3i th\u00EDch b\u1EB1ng ti\u1EBFng Anh, d\u00E0nh cho ng\u01B0\u1EDDi \u0111\u00E3 c\u00F3 n\u1EC1n t\u1EA3ng. \u0110\u1ECDc ch\u01B0\u01A1ng v\u1EC1 ch\u1EE7 ng\u1EEF\u2013v\u1ECB ng\u1EEF, danh t\u1EEB\u2013\u0111\u1ED9ng t\u1EEB, sau \u0111\u00F3 \u0111\u1EBFn \u0111\u1EA1i t\u1EEB v\u00E0 m\u1EC7nh \u0111\u1EC1; l\u00E0m b\u00E0i cu\u1ED1i ch\u01B0\u01A1ng r\u1ED3i \u0111\u1ED1i chi\u1EBFu \u0111\u00E1p \u00E1n cu\u1ED1i s\u00E1ch. Ng\u01B0\u1EDDi m\u1EDBi h\u1ECDc n\u00EAn b\u1EAFt \u0111\u1EA7u b\u1EB1ng b\u00E0i gi\u1EA3ng ti\u1EBFng Vi\u1EC7t trong l\u1ED9 tr\u00ECnh Aucora."}</p><small>Tệp gốc giữ nguyên. Tài liệu bổ trợ chưa được dịch toàn bộ sang tiếng Việt; không cộng vào tiến độ CEFR/HSK/TOEIC của Aucora. Giá, địa danh và ví dụ trong bản cũ có thể mang tính lịch sử.</small></section>
 {selected.map((g, rowIndex) => keyedNode((<><section className="progress-panel"><h2>{escape(g.title)}</h2><p>{escape(g.author)}</p>{g.audioCredit ? (<><p>Bản thu: {escape(g.audioCredit)}</p></>) : ""}<p><a href={escape(g.sourceUrl)} target="_blank" rel="noopener">Trang nguồn</a> · <a href={escape(g.licenseUrl)} target="_blank" rel="noopener">{escape(g.license)}</a> · Giữ nguyên bản gốc và thông báo quyền của từng tài sản bên trong.</p></section></>), rowIndex))}
 {searchForm("T\u00ECm s\u00E1ch ho\u1EB7c b\u1EA3n thu")}{parts.length > 1 ? (<><div className="tabs" aria-label="Chọn phần giáo trình">{["all", ...parts].map((part, rowIndex) => keyedNode((<><button data-action="open-part" data-type={part} aria-pressed={String(part) === openPart} className={String(part) === openPart ? "selected" : ""}>{part === "all" ? "T\u1EA5t c\u1EA3 ph\u1EA7n" : part === 0 ? "M\u1EE5c l\u1EE5c v\u00E0 b\u1ED5 tr\u1EE3" : "Ph\u1EA7n " + part}</button></>), rowIndex))}</div></>) : ""}
 <div className="tabs" aria-label="Loại tài liệu">{[["all", "T\u1EA5t c\u1EA3"], ["pdf", "S\u00E1ch v\u00E0 b\u00E0i ch\u1EEF"], ["mp3", "B\u1EA3n thu"]].map(([kind, label], rowIndex) => keyedNode((<><button data-action="open-kind" data-type={kind} aria-pressed={kind === openKind} className={kind === openKind ? "selected" : ""}>{label}</button></>), rowIndex))}</div>
 <p className="library-count">{rows.length} tài liệu · Trang {page + 1}</p>{hasRecordings ? (<><div className="summary-actions"><button className="secondary" data-action="open-speed">Tốc độ nghe: {openSpeed}×</button><button className="secondary" data-action="stop-open-audio">Dừng nghe</button></div></>) : ""}
 <div className="saved-list">{rows.slice(page * 12, (page + 1) * 12).map((r, rowIndex) => keyedNode((<><article className="saved-card"><p className="subtle-label">{r.part ? "Ph\u1EA7n " + r.part : "M\u1EE5c l\u1EE5c / b\u1ED5 tr\u1EE3"} · {r.kind.toUpperCase()} · {(r.bytes / 1048576).toFixed(1)} MB</p><h2>{escape(r.title)}</h2>{r.sourceNote ? (<><p className="form-note">{escape(r.sourceNote)}</p></>) : ""}<div className="summary-actions">{r.kind === "mp3" ? (<><button className="secondary" data-action="open-audio" data-id={escape(r.id)}>Nghe bản thu</button></>) : (<><a className="secondary" href={escape(r.url)} target="_blank" rel="noopener">Mở PDF</a></>)}<a className="text-button" href={escape(r.url)} download={true}>Tải bản gốc</a><a className="text-button" href={escape(r.sourceUrl)} target="_blank" rel="noopener">Đối chiếu nguồn</a></div></article></>), rowIndex))}</div>{!rows.length ? (<><p>Không có tài liệu khớp bộ lọc. Thử tìm bằng số Unit hoặc tên chủ đề tiếng Anh.</p></>) : ""}
 <div className="summary-actions">{page ? (<><button className="secondary" data-action="previous-page">Trang trước</button></>) : ""}{(page + 1) * 12 < rows.length ? (<><button className="secondary" data-action="next-page">Trang sau</button></>) : ""}</div></>));
        }
        function learningLinks() { return (<>{study4Course && <p className="lx-course-link"><a className="primary" href="#study4">Khóa TOEIC riêng · Học cùng Study4 {icon('back')}</a></p>}<div className="summary-actions lx-resource-tools"><a className="secondary" href={routeUrl('path')}>Lộ trình học</a><a className="secondary" href={routeUrl('review')}>Ôn tập hôm nay</a><a className="secondary" href={routeUrl('library')}>Tra cứu và ôn bài</a><a className="secondary" href={routeUrl('open-courses')}>Sách và bài nghe</a><button className="secondary" data-action="diagnostic">Kiểm tra đầu vào</button></div></>); }
        const main = mainRef.current!, dialog = dialogRef.current!;
        const course = () => courses[state.preferences.language];
        const levelLabel = () => learningLevelLabel(catalog.levels.find(l => l.id === state.preferences.level && l.language === state.preferences.language)) || state.preferences.level;
        const goalLabel = () => state.preferences.goal === 'communication' ? 'Giao tiếp thực tế' : state.preferences.goal === 'exam' ? `Luyện thi ${course().exam}` : `Giao tiếp & ${course().exam}`;
        const typeLabel = t => ({ listen: 'Nghe hiểu', vocab: 'Từ vựng và phát âm', grammar: 'Ngữ pháp', reading: 'Đọc hiểu' }[t] || 'Kết hợp');
        const statusLabel = u => u.track === 'legacy' ? 'Bài cũ · Chưa kiểm định' : u.reviewStatus === 'human-reviewed' ? 'Đã có người duyệt' : 'AI biên soạn · Chưa có người duyệt';
        const lines = (text: unknown) => joinLines(String(text || '').split('\n'));
        const scope = () => new URLSearchParams({ language: state.preferences.language, level: state.preferences.level });
        const count = t => catalog.counts.filter(c => c.language === state.preferences.language && c.level === state.preferences.level && (t === 'all' || c.type === t)).reduce((s, c) => s + c.count, 0);
        async function api(path: string, method = 'GET', data?: unknown) {
            const res = await fetch(appPath('/api' + path), { method, signal: lifecycle.signal, headers: data === undefined ? {} : { 'Content-Type': 'application/json' }, body: data === undefined ? undefined : JSON.stringify(data) });
            const value = resourcePaths(await res.json(),'/aucora',integrated);
            if (res.status === 401) {
                location.replace(loginPath);
                throw Error('Vui lòng đăng nhập');
            }
            if (!res.ok)
                throw Error(value.error || 'Không đọc được dữ liệu local');
            return value;
        }
        const profileAPI = (action: string, method = 'GET', data?: unknown) => api(`/profiles/${profileId}/${action}`, method, data);
        let toastTimer: ReturnType<typeof setTimeout>;
        function notify(message) {
            if (lifecycle.signal.aborted)
                return;
            if (dialog.open) {
                dialog.querySelector<DomControl>('#preferences-status').textContent = message;
                return;
            }
            const el = document.querySelector<DomControl>('#toast');
            el.textContent = message;
            el.classList.add('show');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => el.classList.remove('show'), 6500);
        }
        async function run(work) {
            try {
                await work();
            }
            catch (e) {
                notify(e.message);
            }
        }
        function updateShell(route: string) { setShell({ route, code: course().code, name: course().name, goal: goalLabel(), profile: profileLabel(state.profile, profiles) }); }
        function header(title, subtitle) {
            const design = {
                'Luyện tập': ['PHÒNG LUYỆN TẬP', 'Chọn kỹ năng, tìm câu hỏi và luyện theo nhịp của bạn.'],
                'Bài học': ['THƯ VIỆN KIẾN THỨC', 'Khám phá giáo trình và tài nguyên theo lộ trình học.'],
                'Sổ tay của tôi': ['GHI NHỚ & ÔN TẬP', 'Giữ lại những mẫu câu đáng nhớ để luyện lại.'],
                'Tiến độ học': ['NHẬT KÝ HỌC TẬP', 'Theo dõi kết quả thực hành và kỹ năng cần củng cố.'],
            }[title];
            return (<><header className="page-header"><div>{design&&<span className="lx-kicker">{design[0]}</span>}<h1>{escape(title)}</h1><p>{escape(subtitle)}</p>{design&&<p className="lx-intro">{design[1]}</p>}</div><button className="course-button" data-action="preferences"><span className="mini-language">{course().code}</span>{course().name}<span className="chevron">⌄</span></button></header></>); }
        function sampleNote() { return (<><p className="sample-note">{icon("book")} {units.length} bài ở mức này · {count("all")} câu luyện · Giáo trình đang biên soạn, chưa quy đổi điểm TOEIC/HSK.</p></>); }
        function practiceCards() { return ['listen', 'vocab', 'grammar', 'reading'].map((t, rowIndex) => keyedNode((<><button className="practice-card" data-action="start" data-type={t} {...dynamicAttributes(count(t) ? "" : "disabled")}><span className="skill-icon" aria-hidden="true">{icon(t === "listen" ? "headphones" : t === "vocab" ? "bookmark" : t === "grammar" ? "layers" : "book")}</span><strong>{typeLabel(t)}</strong><span className="muted">{t === "listen" ? "C\u00F3 l\u1EDDi tho\u1EA1i v\u00E0 b\u1EA3n d\u1ECBch" : t === "reading" ? "\u0110\u1ECDc v\u00E0 t\u00ECm th\u00F4ng tin trong ng\u1EEF c\u1EA3nh" : "\u0110\u1ECDc gi\u1EA3i th\u00EDch sau m\u1ED7i c\u00E2u tr\u1EA3 l\u1EDDi"}</span><span className="card-link">{count(t)} câu luyện</span></button></>), rowIndex)); }
        function weekStrip() { const now = new Date(), offset = (now.getDay() + 6) % 7; return Array.from({ length: 7 }, (_, i) => { const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset + i), done = state.history.some(h => h.language === state.preferences.language && h.date === localDate(day)); return (<><div className={"week-day " + String(done ? "done" : "") + " " + String(i === offset ? "today" : "")}><span>{["T2", "T3", "T4", "T5", "T6", "T7", "CN"][i]}</span><span className="day-circle">{done ? icon("check") : day.getDate()}</span></div></>); }); }
        function tutorView(data) {
            setView(<Study4Tutor key={profileId} initial={data} save={async input => {
                study4Course = await profileAPI('study4', 'POST', input);
                return study4Course;
            }} />);
        }
        function home() {
            if (study4Course && state.preferences.language === 'en') { tutorView(study4Course); return; }
            const stats = calculateStats(state.history, state.preferences.language), next = units.find(u => !state.completed.includes(u.id));
            setView((<>{header("H\u1ECDc m\u1ED7i ng\u00E0y", `${course().name} · ${levelLabel()} · ${goalLabel()}`)}<div className="home-grid"><section className="daily-panel"><img className="hero-emblem" src={appPath('/assets/emblem.webp')} alt="" aria-hidden="true" width="178" height="178"/><div className="section-heading"><span className="subtle-label">Bài học tiếp theo</span><span className="duration">{icon("clock")} Học theo nhịp của bạn</span></div><h2>{next ? escape(next.title) : units.length ? "\u00D4n t\u1EADp ki\u1EBFn th\u1EE9c" : "Ch\u1ECDn m\u1EE9c \u0111\u1EC3 b\u1EAFt \u0111\u1EA7u"}</h2><p>{next ? "\u0110\u1ECDc b\u00E0i gi\u1EA3ng v\u00E0 l\u00E0m c\u00E2u luy\u1EC7n theo ch\u1EE7 \u0111\u1EC1." : units.length ? "B\u1EA1n \u0111\u00E3 l\u00E0m \u0111\u00FAng c\u00E1c c\u00E2u luy\u1EC7n hi\u1EC7n c\u00F3. H\u00E3y quay l\u1EA1i \u00F4n b\u00E0i." : "M\u1EE9c n\u00E0y ch\u01B0a c\u00F3 b\u00E0i m\u1EDBi \u0111\u1EC3 h\u1ECDc."}</p><div className="session-meta"><span>{icon("book")} Đọc bài giảng, rồi thực hành</span><span>{units.length} bài học</span></div>{next ? (<><a className="primary" href={routeUrl('resources/'+String(next.id))}>{icon("play")} Mở bài học</a></>) : units.length ? (<><a className="secondary" href={routeUrl('resources')}>Xem bài học</a></>) : (<><button className="secondary" data-action="preferences">Chọn mức có bài học</button></>)}</section>
 <section className="rhythm-panel"><div className="section-heading"><h2>Tiến độ tuần này</h2>{icon("sprout")}</div><div className="rhythm-number">{stats.weekDays}<span> ngày học tuần này</span></div><p className="muted">Hoàn thành 4 câu để giữ nhịp học</p><div className="week-strip">{weekStrip()}</div><div className="today-count"><span>Hôm nay</span><strong>{stats.today} câu đã làm</strong></div><div className="progress-track" role="progressbar" aria-label="Mục tiêu bốn câu mỗi ngày" aria-valuenow={Math.min(stats.today, 4)} aria-valuemin={0} aria-valuemax={4}><span style={{ width: String(Math.min(stats.today / 4, 1) * 100) + "%" }}></span></div><small>{stats.today >= 4 ? "B\u1EA1n \u0111\u00E3 \u0111\u1EA1t m\u1EE5c ti\u00EAu nh\u1ECF h\u00F4m nay." : "M\u1EE5c ti\u00EAu nh\u1ECF: ho\u00E0n th\u00E0nh 4 c\u00E2u h\u00F4m nay."}</small></section>
 <section className="practice-section"><div className="section-heading"><h2>Luyện từng kỹ năng</h2><a href={routeUrl('practice')}>Tất cả bài luyện</a></div><div className="practice-options">{practiceCards()}</div></section><section className="focus-panel"><div className="section-heading"><h2>Mục tiêu hiện tại</h2><button className="text-button" data-action="preferences">Điều chỉnh</button></div><span className="goal-name">{goalLabel()}</span><p>{escape(levelLabel())} · {course().name}</p><div className="focus-line">{icon("layers")} {units.filter(u => state.completed.includes(u.id)).length}/{units.length} bài đã làm đúng toàn bộ câu, không dùng gợi ý</div></section>
 <section className="phrase-panel"><div><span className="subtle-label">Ghi chú ngôn ngữ</span><h2 lang={course().locale}>{course().phrase}</h2><p>{course().translation}</p></div><button className="icon-button" data-action="speak-phrase" aria-label="Nghe câu hôm nay">{icon("volume")}</button></section><section className="tutor-note"><span className="tutor-star">{icon("book")}</span><div><h2>Giải thích ngay trong bài</h2><p>Gợi ý được biên soạn sẵn, giải thích sau mỗi câu trả lời.</p><small>Giải thích có sẵn trong giáo trình</small></div></section></div><div className="resource-entry"><div><strong>Giáo trình có thứ tự</strong><p>Phát âm, ví dụ, lỗi thường gặp, bài nghe và đọc.</p></div><a className="secondary" href={routeUrl('resources')}>Mở bài học</a></div>{learningLinks()}{sampleNote()}</>));
        }
        function searchForm(label = 'Tìm bài theo chủ đề') { return (<><form className="library-search" id="library-search"><label htmlFor="library-query">{escape(label)}</label><div><div className="search-field">{icon("search")}<input key={libraryQuery} id="library-query" name="query" type="search" defaultValue={escape(libraryQuery)} placeholder={escape(label)}/><button className="search-clear" type="button" data-action="clear-search" aria-label="Xóa từ khóa">{icon("close")}</button></div><button className="secondary" type="submit">Tìm kiếm</button></div></form></>); }
        function practice(total) { setView((<>{header("Luy\u1EC7n t\u1EADp", `${levelLabel()} · Chọn kỹ năng để củng cố`)}<div className="lx-section-title"><h2>Chọn kỹ năng</h2><p>Bắt đầu một phiên luyện tập theo chủ đề.</p></div><div className="practice-options library-cards">{practiceCards()}</div><div className="section-heading library-heading"><h2>Thư viện bài luyện</h2><a href={routeUrl('resources')}>Đọc tài liệu trước khi luyện</a></div>{searchForm()}<div className="tabs" aria-label="Lọc dạng bài">{["all", "listen", "vocab", "grammar", "reading"].map((t, rowIndex) => keyedNode((<><button data-action="filter" data-type={t} aria-pressed={t === currentTab} className={t === currentTab ? "selected" : ""}>{t === "all" ? "T\u1EA5t c\u1EA3" : typeLabel(t)}</button></>), rowIndex))}</div><p className="library-count">{total} câu · Trang {page + 1}</p><div className="lesson-list">{questions.map((q, rowIndex) => keyedNode((<><button className="lesson-row" data-action="start-single" data-id={q.id}><span className="row-icon">{icon(q.type === "listen" ? "headphones" : "book")}</span><span className="row-title"><strong>{escape(q.prompt)}</strong><small>{escape(q.topic)} · {typeLabel(q.type)}</small></span><span className="row-status">{state.history.some(h => h.lessonId === q.id) ? "Luy\u1EC7n l\u1EA1i" : "Ch\u01B0a h\u1ECDc"}</span><span className="row-play">{icon("play")}</span></button></>), rowIndex))}</div>{!total ? (<><p className="form-note">{(count("all") ? "Kh\u00F4ng t\u00ECm th\u1EA5y c\u00E2u luy\u1EC7n ph\u00F9 h\u1EE3p. Th\u1EED t\u1EEB kh\u00F3a ho\u1EB7c k\u1EF9 n\u0103ng kh\u00E1c." : "M\u1EE9c n\u00E0y ch\u01B0a c\u00F3 b\u00E0i. Ch\u1ECDn m\u1EE9c c\u00F3 b\u00E0i h\u1ECDc trong C\u00E0i \u0111\u1EB7t h\u1ECDc t\u1EADp.")}</p></>) : ""}<div className="summary-actions">{page ? (<><button className="secondary" data-action="previous-page">Trang trước</button></>) : ""}{(page + 1) * 12 < total ? (<><button className="secondary" data-action="next-page">Trang sau</button></>) : ""}</div>{sampleNote()}</>)); }
        function resources() { setDictionary(null); const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd'); const rows = units.filter(u => norm(`${u.title} ${u.summary}`).includes(norm(libraryQuery))); setView((<>{header("B\u00E0i h\u1ECDc", `${course().name} · ${levelLabel()}`)}<section className="curriculum-intro"><h2>Nội dung giáo trình</h2><p>{units.length} bài · {units.reduce((n, u) => n + u.lexemeCount, 0)} mục từ/nghĩa theo bài · {count("all")} câu luyện. Các mục từ lặp lại giữa bài dùng để ôn, không tính là từ mới riêng biệt.</p><small>{state.preferences.level.startsWith("legacy") ? "Kho b\u00E0i c\u0169: ch\u01B0a c\u00F3 ki\u1EC3m \u0111\u1ECBnh chu\u1EA9n n\u0103ng l\u1EF1c." : "Gi\u00E1o tr\u00ECnh m\u1EDBi \u0111ang bi\u00EAn so\u1EA1n. L\u00E0m \u0111\u00FAng m\u1ED9t b\u00E0i l\u00E0 k\u1EBFt qu\u1EA3 n\u1ED9i b\u1ED9, ch\u01B0a ch\u1EE9ng nh\u1EADn CEFR ho\u1EB7c HSK."}</small></section>{learningLinks()}{searchForm()}<div className="lx-section-title"><h2>Giáo trình nền tảng</h2><p>Chọn một bài để đọc kiến thức và thực hành.</p></div><div className="material-grid">{rows.map((u, rowIndex) => keyedNode((<><article className="material-card"><div className="lx-unit"><span>BÀI {String(units.indexOf(u)+1).padStart(2,'0')}</span><span>{course().code}</span></div><span className="subtle-label">{escape(statusLabel(u))}</span><h2><a href={routeUrl('resources/'+String(u.id))}>{escape(u.title)}</a></h2><p>{escape(u.summary)}</p><span className="material-meta">{u.lexemeCount} mục từ/nghĩa · {u.exerciseCount} câu luyện</span><div className="material-progress">{state.completed.includes(u.id) ? "\u0110\u00E3 l\u00E0m \u0111\u00FAng to\u00E0n b\u1ED9 c\u00E2u kh\u00F4ng d\u00F9ng g\u1EE3i \u00FD" : `Đã thử ${new Set(state.history.filter(h => h.unitId === u.id).map(h => h.lessonId)).size}/${u.exerciseCount} câu`}<div className="progress-track" aria-hidden="true"><span style={{width:`${Math.min(100,new Set(state.history.filter(h=>h.unitId===u.id).map(h=>h.lessonId)).size/Math.max(1,u.exerciseCount)*100)}%`}}/></div></div><a className="secondary" href={routeUrl('resources/'+String(u.id))}>Mở bài học</a></article></>), rowIndex))}</div>{!rows.length ? (<><p className="form-note">{(units.length ? "Kh\u00F4ng t\u00ECm th\u1EA5y b\u00E0i ph\u00F9 h\u1EE3p v\u1EDBi t\u1EEB kh\u00F3a. Th\u1EED t\u1EEB kh\u00F3a kh\u00E1c." : "M\u1EE9c n\u00E0y ch\u01B0a c\u00F3 b\u00E0i. Ch\u1ECDn m\u1EE9c c\u00F3 b\u00E0i h\u1ECDc trong C\u00E0i \u0111\u1EB7t h\u1ECDc t\u1EADp.")}</p></>) : ""}{dictionaryForm()}{sampleNote()}</>)); }
        function referenceLinks(refs) { return refs?.length ? (<><section className="material-section"><h2>Tra sâu và nghe thêm từ bản gốc</h2><p className="muted">Giải thích nguồn bằng tiếng Anh/Trung. Tài liệu bổ trợ có nội dung khác bài luyện Aucora; không cộng vào hoàn thành bài.</p>{refs.map((r, rowIndex) => keyedNode((<><article><h3>{escape(r.title)}</h3><p>{escape(r.section)}</p><p>{escape(r.author)} · <a href={escape(r.licenseUrl)} target="_blank" rel="noopener">{escape(r.license)}</a></p><a className="secondary" href={escape(r.url)} target="_blank" rel="noopener">{r.kind === "pdf" ? "M\u1EDF PDF local" : "M\u1EDF b\u1EA3n thu local"}</a></article></>), rowIndex))}<a href={routeUrl('open-courses')} className="text-button">Xem toàn bộ sách và bản thu</a></section></>) : ''; }
        function unitDetail(u) { const locked = (u.prerequisites || []).some(id => !state.completed.includes(id)); const g = u.grammar, prereqs = (u.prerequisites || []).map(id => catalog.objectives.find(o => o.id === id)?.title || id); setView((<><a className="back-link" href={routeUrl('resources')}>{icon("back")} Tất cả tài liệu</a>{header(u.title, u.summary)}<div className="unit-toolbar"><span>{u.vocabulary.length} mục từ/nghĩa · {u.exerciseIds.length} câu luyện</span><button className="primary" data-action="start-unit" data-id={u.id} {...dynamicAttributes(locked ? "disabled" : "")}>Luyện bài này</button></div><p className="form-note">{escape(statusLabel(u))} · Phiên bản {escape(u.contentVersion || "legacy")}<br />{escape(u.reviewNotes || "Ch\u01B0a ki\u1EC3m \u0111\u1ECBnh \u0111\u1ED9c l\u1EADp.")}</p><div className="unit-content"><section className="material-section"><h2>Mục tiêu và kiến thức cần trước</h2><p>{joinLines(u.objectives.map(id => escape(catalog.objectives.find(o => o.id === id)?.title || id))) || "B\u00E0i luy\u1EC7n c\u0169 ch\u01B0a \u00E1nh x\u1EA1 chu\u1EA9n."}</p><p className="muted">{prereqs.length ? "N\u00EAn h\u1ECDc tr\u01B0\u1EDBc: " + escape(prereqs.join("; ")) : "C\u00F3 th\u1EC3 b\u1EAFt \u0111\u1EA7u t\u1EEB b\u00E0i n\u00E0y."}</p></section>{(u.sections || []).map((s, rowIndex) => keyedNode((<><section className="material-section"><h2>{escape(s.title)}</h2><p className="lecture-text">{lines(s.text)}</p></section></>), rowIndex))}<section className="material-section"><h2>Từ vựng trong ngữ cảnh</h2><div className="word-grid">{u.vocabulary.map((w, i) => keyedNode((<><article className="word-card"><div className="section-heading"><h3 lang={course().locale}>{escape(w.word)}</h3><button className="icon-button" data-action="word-audio" data-index={i} aria-label={"Nghe v\u00ED d\u1EE5 v\u1EDBi " + String(escape(w.word))}>{icon("volume")}</button></div><p className="pinyin">{escape(w.pronunciation)}</p><strong>{escape(w.meaning)}</strong><p lang={course().locale}>{escape(w.example)}</p>{w.examplePinyin ? (<><p className="pinyin" lang="zh-Latn">{escape(w.examplePinyin)}</p></>) : ""}<p className="muted">{escape(w.translation)}</p></article></>), i))}</div></section>{g ? (<><section className="material-section grammar-guide"><h2>{escape(g.title)}</h2><p><strong>Cấu trúc:</strong> {escape(g.form || "")}</p><p>{escape(g.usage)}</p><p><strong>Ngoại lệ và giới hạn:</strong> {escape(g.exceptions || "Ch\u01B0a b\u1ED5 sung")}</p><p><strong>Lỗi người Việt thường gặp:</strong> {escape(g.commonErrorsVi)}</p><blockquote>{lines(g.example)}<p className="muted">{lines(g.translation)}</p></blockquote></section></>) : ""}{u.listening ? (<><section className="material-section"><div className="section-heading"><h2>Nghe và hiểu tình huống</h2><button className="secondary" data-action="unit-audio">{icon("headphones")} Nghe bài</button></div><p className="form-note">{audioMap[u.id + "-listening"] ? "Audio local \u00B7 Gi\u1ECDng t\u1ED5ng h\u1EE3p, ch\u01B0a \u0111\u01B0\u1EE3c ng\u01B0\u1EDDi duy\u1EC7t ph\u00E1t \u00E2m." : "Gi\u1ECDng tr\u00ECnh duy\u1EC7t d\u1EF1 ph\u00F2ng \u00B7 C\u00F3 th\u1EC3 c\u1EA7n m\u1EA1ng; xem l\u1EDDi tho\u1EA1i n\u1EBFu kh\u00F4ng ph\u00E1t \u0111\u01B0\u1EE3c."}</p><details className="study-transcript"><summary>Lời thoại và bản dịch</summary><p lang={course().locale}>{lines(u.listening.text)}</p>{u.listening.pinyin ? (<><p className="pinyin">{lines(u.listening.pinyin)}</p><small>{escape(u.listening.pinyinConvention)}</small></>) : ""}<p className="muted">{lines(u.listening.translation)}</p></details></section></>) : ""}{u.reading ? (<><section className="material-section"><h2>Đọc và nắm thông tin</h2><div className="reading-passage" lang={course().locale}>{lines(u.reading.text)}</div>{u.reading.pinyin ? (<><p className="pinyin">{lines(u.reading.pinyin)}</p></>) : ""}<details className="study-transcript"><summary>Bản dịch tiếng Việt</summary><p>{lines(u.reading.translation)}</p></details></section></>) : ""}{referenceLinks(u.references)}<p className="form-note">Nguồn định hướng: {escape((u.sources || ["legacy-baseline"]).join(", "))}. Bài giảng tự biên soạn; không phải đề thi chính thức.</p><button className="primary" data-action="start-unit" data-id={u.id} {...dynamicAttributes(locked ? "disabled" : "")}>Kiểm tra kiến thức bài này</button><a href={routeUrl('resources')} className="secondary">Quay lại thư viện</a></div></>)); }
        function notebook(total) {
            const saved=questions.filter(q=>q.language===state.preferences.language);
            setView(<>{header('Sổ tay của tôi', `${course().name} · ${total} mẫu câu đã lưu`)}
                {(total>0||libraryQuery)&&<div className="lx-notebook-toolbar">{searchForm('Tìm trong sổ tay')}<span role="status">{total} mẫu câu</span></div>}
                {saved.length?<div className="saved-list">{saved.map(q=><article className="saved-card" key={q.id}><div className="section-heading"><span className="muted">{q.topic}</span><button className="icon-button" data-action="toggle-save" data-id={q.id} aria-label={`Bỏ lưu ${q.phrase}`}>{icon('bookmark')}</button></div><h2>{q.phrase}</h2><p>{q.meaning}</p><button className="text-button" data-action="start-single" data-id={q.id}>Luyện lại</button></article>)}</div>:<section className="empty-state">{icon('bookmark')}<h2>{libraryQuery?'Không tìm thấy mẫu câu phù hợp':'Chưa có mẫu câu đã lưu'}</h2><p>{libraryQuery?'Thử từ khóa khác hoặc xóa bộ lọc.':'Lưu câu sau khi trả lời để quay lại luyện tập.'}</p>{libraryQuery?<button type="button" className="secondary" data-action="clear-search">Xóa bộ lọc</button>:<a className="primary" href={routeUrl('practice')}>Bắt đầu luyện tập</a>}</section>}
            </>);
        }
        function progress() { const stats = calculateStats(state.history, state.preferences.language), rows = state.history.filter(h => h.language === state.preferences.language), skills = [...new Set(rows.map(h => h.skill))]; setView((<>{header("Ti\u1EBFn \u0111\u1ED9 h\u1ECDc", `${profileLabel(state.profile, profiles)} · ${course().name}`)}<section className="stats-strip"><div><span>Câu đã làm</span><strong>{stats.total}</strong></div><div><span>Trả lời đúng</span><strong>{stats.correct}</strong></div><div><span>Độ chính xác</span><strong>{stats.accuracy === null ? "\u2014" : stats.accuracy + "%"}</strong></div><div><span>Ngày học</span><strong>{stats.days}</strong></div></section><section className="progress-panel"><h2>Kết quả theo kỹ năng</h2><p className="muted">Kết quả thực hành, chưa quy đổi CEFR, TOEIC hoặc HSK.</p>{skills.length ? skills.map((s, rowIndex) => { const attempts = rows.filter(h => h.skill === s), right = attempts.filter(h => h.correct).length; return keyedNode((<><div className="skill-row"><div><strong>{escape(s)}</strong><span>{right}/{attempts.length} câu đúng · {attempts.filter(h => h.hinted).length} câu dùng hỗ trợ</span></div><div className="progress-track"><span style={{ width: String(100 * right / attempts.length) + "%" }}></span></div></div></>), rowIndex); }) : (<><div className="lx-progress-empty">{icon('chart')}<strong>Chưa có lượt luyện tập</strong><small>Hoàn thành một bài luyện để bắt đầu theo dõi kết quả.</small><a className="primary" href={routeUrl('practice')}>Bắt đầu luyện tập</a></div></>)}</section><p className="form-note">Lưu trong runtime/aucora.sqlite trên máy chạy server. Sao lưu ở Cài đặt học tập. Hoàn thành bài không đồng nghĩa đã thành thạo cả mức.</p></>)); }
        async function start(type = 'all', questionId?: string, unitId?: string) {
            const queue = await profileAPI('session', 'POST', { type, questionId, unitId });
            if (!queue.length) {
                notify('Mức này chưa có câu luyện. Chọn Pre-A1 hoặc nền tảng Pinyin.');
                return;
            }
            beginQueue(queue);
        }
        function beginQueue(queue, extra = {}) {
            stopAudio();
            session = { queue, index: 0, response: null, answered: false, hinted: false, transcript: false, results: [], started: Date.now(), finished: false, attemptId: newAttemptId(), ...extra };
            if (route() === 'lesson')
                run(render);
            else
                go('lesson');
        }
        const hasResponse = () => session?.response !== null && String(session?.response).trim() !== '';
        function lesson() {
            if (!session) {
                go('home');
                return;
            }
            if (session.finished) {
                summary();
                return;
            }
            const q = session.queue[session.index], mcq = !q.format || q.format === 'mcq', saved = state.saved.includes(q.id);
            const input = mcq ? (<><fieldset className="answers" {...dynamicAttributes(session.answered ? "disabled" : "")}><legend className="sr-only">Chọn đáp án</legend>{q.options.map((o, i) => keyedNode((<><label className={"answer " + String(session.response === i ? "chosen" : "") + " " + String(session.answered && i === session.feedback.answer ? "correct" : "") + " " + String(session.answered && session.response === i && !session.feedback.correct ? "incorrect" : "")}><input type="radio" name="answer" defaultValue={i} {...dynamicAttributes(session.response === i ? "checked" : "")}/><span className="answer-letter">{String.fromCharCode(65 + i)}</span><span>{escape(o)}</span></label></>), i))}</fieldset></>) : (<><label htmlFor="typed-answer">{q.format === "ordering" ? "Ch\u1ECDn t\u1EEB theo th\u1EE9 t\u1EF1 ho\u1EB7c g\u00F5 c\u1EA3 c\u00E2u" : q.format === "dictation" ? "Nghe r\u1ED3i g\u00F5 l\u1EA1i; c\u00F3 th\u1EC3 xem l\u1EDDi tho\u1EA1i n\u1EBFu m\u00E1y kh\u00F4ng ph\u00E1t \u0111\u01B0\u1EE3c" : "Nh\u1EADp c\u00E2u tr\u1EA3 l\u1EDDi"}</label>{q.tokens ? (<><div className="summary-actions">{q.tokens.map((t, i) => keyedNode((<><button className="secondary" data-action="token" data-index={i} {...dynamicAttributes(session.answered ? "disabled" : "")}>{escape(t)}</button></>), i))}<button className="text-button" data-action="clear-answer" {...dynamicAttributes(session.answered ? "disabled" : "")}>Xóa</button></div></>) : ""}<input id="typed-answer" className="typed-answer" key={session.attemptId} name="typed-answer" defaultValue={escape(session.response ?? "")} lang={course().locale} autoComplete="off" autoCapitalize="off" spellCheck={false} {...dynamicAttributes(session.answered ? "disabled" : "")}/><p className="form-note">{course().code === "\u4E2D" ? "Nh\u1EADp ch\u1EEF H\u00E1n ho\u1EB7c Pinyin \u0111\u00FAng theo y\u00EAu c\u1EA7u c\u1EE7a \u0111\u1EC1. V\u1EDBi Pinyin, gi\u1EEF d\u1EA5u thanh v\u00E0 \u00FC. C\u00F3 th\u1EC3 sao ch\u00E9p k\u00FD t\u1EF1 t\u1EEB b\u00E0i gi\u1EA3ng." : "Ch\u1EA5p nh\u1EADn d\u1EA1ng r\u00FAt g\u1ECDn c\u00F3 ghi trong \u0111\u00E1p \u00E1n; kh\u00F4ng ch\u1EA5m c\u00E2u vi\u1EBFt t\u1EF1 do."}</p></>);
            setView((<><div className="lesson-top"><a href={routeUrl('home')} className="back-link">{icon("back")} Thoát bài học</a><span>{session.mode === "diagnostic" ? "Ki\u1EC3m tra \u0111\u1EA7u v\u00E0o \u00B7 " : ""}{session.index + 1}/{session.queue.length} thử thách</span></div><div className="session-progress">{session.queue.map((_, i) => keyedNode((<><span className={i < session.index ? "complete" : i === session.index ? "current" : ""}></span></>), i))}</div><div className="lesson-layout"><section className="question-panel"><div className="section-heading"><span className="lesson-kind">{icon(q.type === "listen" ? "headphones" : "book")}{typeLabel(q.type)}</span><span className="muted">{escape(q.topic)}</span></div><h1>{escape(q.title)}</h1>{session.mode === "diagnostic" ? (<><p className="form-note">{escape(session.assessmentNotice)}</p></>) : ""}{q.audio ? (<><div className="audio-player"><button className="play-audio" data-action="audio" aria-label="Nghe">{icon("play")}</button><div><strong>{audioMap[q.id] ? "Nghe audio local" : "Nghe gi\u1ECDng \u0111\u1ECDc tr\u00ECnh duy\u1EC7t"}</strong><span>{audioMap[q.id] ? "Gi\u1ECDng t\u1ED5ng h\u1EE3p \u00B7 Ch\u01B0a c\u00F3 ng\u01B0\u1EDDi duy\u1EC7t" : "D\u1EF1 ph\u00F2ng c\u00F3 th\u1EC3 c\u1EA7n m\u1EA1ng"} · <button className="inline-button" data-action="speed">{session.speed || 1}×</button></span></div></div><button className="text-button" data-action="repeat-audio" aria-pressed={!!session.repeat}>{session.repeat ? "T\u1EAFt l\u1EB7p l\u1EA1i" : "L\u1EB7p l\u1EA1i"}</button>{(audioMap[q.id]?.segments || []).map((_, i) => keyedNode((<><button className="text-button" data-action="audio-segment" data-binding={q.id} data-index={i}>Nghe câu {i + 1}</button></>), i))}<button className="text-button" data-action="transcript" {...dynamicAttributes(session.mode === "diagnostic" ? "disabled" : "")} aria-expanded={session.transcript}>{session.transcript ? "\u1EA8n" : "Xem"} lời thoại</button>{session.transcript ? (<><p className="form-note">Xem lời thoại trước khi trả lời được tính là dùng hỗ trợ.</p><div className="transcript">{lines(q.audio)}{q.audioPinyin ? (<><p className="pinyin">{lines(q.audioPinyin)}</p></>) : ""}<p className="muted">{lines(q.translation)}</p></div></>) : ""}</>) : ""}<h2 className="question-text">{escape(q.prompt)}</h2>{q.passage ? (<><div className="reading-passage">{lines(q.passage)}</div></>) : ""}{input}{session.answered ? (<><div className={"answer-feedback " + String(session.feedback.correct ? "is-correct" : "")} role="status"><strong>{session.feedback.correct ? "\u0110\u00FAng \u0111\u00E1p \u00E1n" : "Ch\u01B0a \u0111\u00FAng \u00B7 Xem l\u1EA1i c\u00E1ch d\u00F9ng"}</strong>{!mcq ? (<><p>Đáp án chấp nhận: {escape(session.feedback.acceptedAnswers.join(" / "))}</p></>) : ""}<p>{escape(session.feedback.explanation)}</p></div><div className="takeaway"><span className="subtle-label">Mẫu câu mang theo</span><strong>{escape(q.phrase)}</strong><p>{escape(q.meaning)}</p><button className="text-button" data-action="toggle-save" data-id={q.id}>{icon("bookmark")}{saved ? "\u0110\u00E3 l\u01B0u" : "L\u01B0u m\u1EABu c\u00E2u"}</button></div></>) : ""}<div className="question-footer"><span>{session.answered ? "\u0110\u1ECDc gi\u1EA3i th\u00EDch tr\u01B0\u1EDBc khi ti\u1EBFp t\u1EE5c" : "Tr\u1EA3 l\u1EDDi \u0111\u1EC3 ki\u1EC3m tra ki\u1EBFn th\u1EE9c"}</span><button className="primary" data-action={session.answered ? "next" : "check"} {...dynamicAttributes(session.answered || hasResponse() ? "" : "disabled")}>{session.answered ? (session.index + 1 === session.queue.length ? "Xem k\u1EBFt qu\u1EA3" : "C\u00E2u ti\u1EBFp theo") : "Ki\u1EC3m tra"}</button></div></section><aside className="tutor-panel"><h2>Gợi ý và giải thích</h2><span className="sample-tag">Nội dung biên soạn sẵn</span><p>Thử trả lời trước, rồi mở gợi ý khi cần.</p><div className="tutor-message">{session.hinted ? escape(q.hint) : "\u0110\u1ECDc l\u1EA1i b\u00E0i gi\u1EA3ng \u0111\u1EC3 t\u00ECm quy t\u1EAFc ho\u1EB7c th\u00F4ng tin li\u00EAn quan."}</div><button className="secondary full" data-action="hint" {...dynamicAttributes(session.hinted || session.answered || session.mode === "diagnostic" ? "disabled" : "")}>Xem gợi ý</button></aside></div></>));
        }
        async function checkAnswer() {
            if (!session || session.answered || session.busy || !hasResponse())
                return;
            const active = session, activeProfile = profileId;
            active.busy = true;
            try {
                const q = active.queue[active.index];
                const feedback = await api(`/profiles/${activeProfile}/${active.mode === 'diagnostic' ? 'diagnostics' : 'attempts'}`, 'POST', { diagnosticId: active.diagnosticId, id: active.attemptId, questionId: q.id, response: active.response, hinted: active.hinted, date: localDate() });
                if (session !== active || profileId !== activeProfile)
                    return;
                active.feedback = feedback;
                active.results.push({ question: q, ...feedback, hinted: active.hinted });
                active.answered = true;
                const loaded = await profileAPI('state');
                if (session !== active)
                    return;
                state = loaded;
                await render();
            }
            finally {
                active.busy = false;
            }
        }
        function summary() { const right = session.results.filter(r => r.correct).length, review = session.results.filter(r => !r.correct || r.hinted); setView((<>{header("K\u1EBFt qu\u1EA3 phi\u00EAn h\u1ECDc", session.mode === "diagnostic" ? "Ki\u1EC3m tra l\u1EA5y m\u1EABu, kh\u00F4ng ch\u1EE9ng nh\u1EADn tr\u00ECnh \u0111\u1ED9" : "\u0110\u00E3 l\u01B0u ti\u1EBFn \u0111\u1ED9 tr\u00EAn m\u00E1y")}<section className="summary-panel">{session.mode === "diagnostic" ? (<><p>Gợi ý ôn tiếp: {escape(catalog.objectives.find(o => o.id === session.results.at(-1)?.diagnostic?.recommendedLessonId)?.title || "Xem l\u1EA1i b\u00E0i n\u1EC1n t\u1EA3ng")}. Kết quả chỉ dựa trên 10 câu lấy mẫu.</p></>) : ""}<h2>{right}/{session.results.length} câu trả lời đúng</h2><p>{session.results.filter(r => r.hinted).length} câu dùng hỗ trợ (gợi ý hoặc lời thoại). {review.length ? "\u00D4n l\u1EA1i c\u00E2u sai ho\u1EB7c \u0111\u00E3 d\u00F9ng h\u1ED7 tr\u1EE3." : "B\u1EA1n \u0111\u00E3 tr\u1EA3 l\u1EDDi \u0111\u00FAng to\u00E0n b\u1ED9 c\u00E2u trong phi\u00EAn n\u00E0y."}</p><div className="summary-recap">{session.results.map((r, rowIndex) => keyedNode((<><p><strong>{r.correct ? "\u2713" : "\u00B7"} {escape(r.question.prompt)}</strong><span>{escape(r.explanation)}</span></p></>), rowIndex))}</div><div className="summary-actions">{review.length && session.mode !== "diagnostic" ? (<><button className="primary" data-action="retry-review">Ôn câu sai hoặc có hỗ trợ</button></>) : ""}<a className="secondary" href={routeUrl('resources')}>Trở lại bài giảng</a><a className="secondary" href={routeUrl('progress')}>Xem tiến bộ</a></div></section></>)); }
        function stopAudio() { setAudioStatus(''); window.speechSynthesis?.cancel(); audioElement?.pause(); audioElement?.remove(); audioElement = null; }
        function speak(text, lang, rate = 0.85) {
            if (!('speechSynthesis' in window)) {
                notify('Máy chưa hỗ trợ giọng đọc. Xem lời thoại để học tiếp.');
                return;
            }
            stopAudio();
            const voice = speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(lang.slice(0, 2)));
            if (!voice) {
                notify('Chưa có giọng phù hợp. Mở lời thoại hoặc cài giọng đọc cho thiết bị.');
                return;
            }
            const u = new SpeechSynthesisUtterance(text);
            u.voice = voice;
            u.lang = lang;
            u.rate = rate;
            u.onerror = e => {
                if (!['canceled', 'interrupted'].includes(e.error))
                    notify('Không phát được giọng đọc; hãy mở lời thoại.');
            };
            speechSynthesis.speak(u);
        }
        async function render() {
            if (!state)
                return;
            const version = ++renderVersion, screen=currentScreen('aucora',integrated), route=screen.split('/')[0];
            try {
                const prefs = state.preferences, loaded = await api('/lessons?' + new URLSearchParams({ language: prefs.language, level: prefs.level }));
                if (version !== renderVersion)
                    return;
                units = loaded;
                if (route === 'study4') {
                    const data = await profileAPI('study4');
                    if (version !== renderVersion) return;
                    tutorView(data);
                }
                else if (route === 'resources' && screen.split('/')[1]) {
                    const u = await api('/lessons/' + encodeURIComponent(screen.split('/')[1]));
                    if (version !== renderVersion)
                        return;
                    if (u.language !== prefs.language || u.level !== prefs.level)
                        throw Error('Bài không thuộc mức hiện tại. Đổi ngôn ngữ/mức để mở bài.');
                    detail = u;
                    unitDetail(u);
                }
                else if (route === 'practice') {
                    const rows = await api('/questions?' + scope() + `&type=${currentTab}&limit=12&offset=${page * 12}&q=${encodeURIComponent(libraryQuery)}`);
                    if (version !== renderVersion)
                        return;
                    questions = rows.items;
                    practice(rows.total);
                }
                else if (route === 'notebook') {
                    const rows = await profileAPI('bookmarks?limit=12&offset=' + page * 12 + '&q=' + encodeURIComponent(libraryQuery));
                    if (version !== renderVersion)
                        return;
                    questions = rows.items;
                    notebook(rows.total);
                    appendView((<><div className="summary-actions">{page ? (<><button className="secondary" data-action="previous-page">Trang trước</button></>) : ""}{(page + 1) * 12 < rows.total ? (<><button className="secondary" data-action="next-page">Trang sau</button></>) : ""}</div></>));
                }
                else if (route === 'path') {
                    const rows = await profileAPI('path');
                    if (version !== renderVersion)
                        return;
                    pathView(rows);
                }
                else if (route === 'review') {
                    const rows = await profileAPI('review?date=' + localDate());
                    if (version !== renderVersion)
                        return;
                    reviewView(rows);
                }
                else if (route === 'library') {
                    const rows = await api('/library?' + scope() + `&kind=${libraryKind}&limit=12&offset=${page * 12}&q=${encodeURIComponent(libraryQuery)}`);
                    if (version !== renderVersion)
                        return;
                    libraryView(rows);
                }
                else if (route === 'open-courses') {
                    const groups = await api('/open-courses');
                    if (version !== renderVersion)
                        return;
                    openCourseView(groups);
                }
                else
                    ({ home, resources, progress, lesson }[route] || home)();
                updateShell(route);
                if (route === 'progress' && state.diagnosticResults?.length)
                    appendView((<><section className="progress-panel"><h2>Kiểm tra đầu vào gần đây</h2><p className="muted">Kết quả lấy mẫu, không chứng nhận chuẩn.</p>{state.diagnosticResults.map((d, rowIndex) => keyedNode((<><p>{escape(d.createdAt.slice(0, 10))} · {d.score}/{d.total} · Gợi ý ôn: {escape(catalog.objectives.find(o => o.id === d.recommendedLessonId)?.title || d.recommendedLessonId)}</p></>), rowIndex))}</section></>));
            }
            catch (e) {
                if (version !== renderVersion)
                    return;
                setView((<><section className="empty-state"><h1>Chưa mở được nội dung</h1><p>{escape(e.message)}</p><a className="secondary" href={routeUrl('home')}>Về trang học</a><button className="secondary" data-action="retry">Thử lại</button></section></>));
            }
        }
        function fillLevels(language, selected) {
            const select = dialog.querySelector<DomControl>('[name="level"]'), levels = availableLevels(catalog, language);
            select.replaceChildren(...levels.map(l => { const o = new Option(learningLevelLabel(l), l.id); const n = catalog.counts.filter(c => c.language === language && c.level === l.id).reduce((a, c) => a + c.count, 0); o.dataset.note = `${n} câu luyện`; return o; }));
            select.value = selected;
            if (!select.value)
                select.value = levels[0]?.id || '';
            dialog.querySelector<DomControl>('#level-note').textContent = levels.some(l => l.id === selected) ? 'Chỉ hiển thị các mức đã có bài học.' : `Nội dung bạn chọn chưa có bài học. Có thể bắt đầu với ${learningLevelLabel(levels[0]) || 'mức khác'}; nhấn Lưu thay đổi để bắt đầu.`;
            syncControls(dialog);
        }
        function openPreferences() {
            dialog.querySelector<DomControl>('[name="profile"]').replaceChildren(...profiles.map(p => { const o = new Option(profileLabel(p, profiles), p.id); o.dataset.note = `${courses[p.preferences.language].name} · ${learningLevelLabel(catalog.levels.find(l => l.language === p.preferences.language && l.id === p.preferences.level)) || p.preferences.level}`; return o; }));
            dialog.querySelector<DomControl>('[name="profile"]').value = profileId;
            dialog.querySelector<DomControl>('#profile-field').hidden = profiles.length < 2;
            dialog.querySelector<DomControl>('#preferences-status').textContent = '';
            for (const k of ['language', 'goal'])
                dialog.querySelector<DomControl>(`[name="${k}"]`).value = state.preferences[k];
            fillLevels(state.preferences.language, state.preferences.level);
            syncControls(dialog);
            if (!dialog.open) {
                dialog.querySelectorAll<DomControl>('details').forEach(d => d.open = false);
                dialog.showModal();
                dialog.querySelector<DomControl>('.preferences-scroll').scrollTop = 0;
            }
        }
        async function activate(id, { preserveRoute = false } = {}) {
            const loaded = await api(`/profiles/${id}/state`);
            stopAudio();
            profileId = id;
            state = loaded;
            study4Course = study4Enabled ? await profileAPI('study4') : null;
            session = null;
            page = 0;
            libraryQuery = '';
            try {
                localStorage.setItem('aucora-active-profile', id);
            }
            catch { }
            if (!preserveRoute && (route()==='lesson' || route().startsWith('resources/')))
                go('home');
            else
                await render();
        }
        listen(document, 'click', event => run(async () => {
            if (event.target.closest('.skip-link')) {
                event.preventDefault();
                main.focus({ preventScroll: integrated });
                return;
            }
            const button = event.target.closest('[data-action]');
            if (!button)
                return;
            const { action, type, id } = button.dataset;
            if (action === 'logout') {
                await api('/auth/logout', 'POST', {});
                location.replace(loginPath);
            }
            else if (action === 'preferences')
                openPreferences();
            else if (action === 'close-preferences')
                dialog.close();
            else if (action === 'retry')
                await render();
            else if (action === 'start')
                await start(type || 'all');
            else if (action === 'start-single')
                await start('all', id);
            else if (action === 'start-unit')
                await start('all', undefined, id);
            else if (action === 'diagnostic') {
                const d = await profileAPI('diagnostics', 'POST', {});
                beginQueue(d.questions, { mode: 'diagnostic', diagnosticId: d.id, assessmentNotice: d.notice });
            }
            else if (action === 'review-start') {
                const d = await profileAPI('review?date=' + localDate());
                if (d.items.length)
                    beginQueue(d.items, { mode: 'review' });
                else
                    notify('Chưa có câu đến hạn ôn.');
            }
            else if (action === 'path-study') {
                await profileAPI('preferences', 'PUT', { ...state.preferences, level: button.dataset.level });
                state = await profileAPI('state');
                go('resources/' + id);
            }
            else if (action === 'library-kind') {
                libraryKind = type;
                page = 0;
                await render();
            }
            else if (action === 'audio-binding')
                playBound(id, '');
            else if (action === 'open-part' || action === 'open-kind') {
                if (action === 'open-part')
                    openPart = type;
                else
                    openKind = type;
                stopAudio();
                page = 0;
                await render();
            }
            else if (action === 'open-audio') {
                const r = openItems.find(r => r.id === id && r.kind === 'mp3');
                if (r) {
                    audioMap[r.id] = { url: r.url };
                    playBound(r.id, '', undefined, { rate: openSpeed, repeat: false });
                }
            }
            else if (action === 'open-speed') {
                openSpeed = openSpeed === 1 ? 0.8 : openSpeed === 0.8 ? 1.2 : 1;
                await render();
                if (audioElement)
                    audioElement.playbackRate = openSpeed;
            }
            else if (action === 'stop-open-audio') {
                stopAudio();
                setAudioStatus('Đã dừng bản thu.');
            }
            else if (action === 'audio-segment')
                playBound(button.dataset.binding, '', Number(button.dataset.index));
            else if (action === 'filter') {
                currentTab = type;
                page = 0;
                await render();
            }
            else if (action === 'next-page' || action === 'previous-page') {
                page += action === 'next-page' ? 1 : -1;
                await render();
            }
            else if (action === 'clear-search') {
                libraryQuery = '';
                page = 0;
                await render();
            }
            else if (action === 'unit-audio' && detail?.listening)
                playBound(detail.id + '-listening', detail.listening.text);
            else if (action === 'word-audio' && detail)
                playBound(detail.vocabulary[Number(button.dataset.index)]?.id, detail.vocabulary[Number(button.dataset.index)]?.example || '');
            else if (action === 'speak-phrase')
                speak(course().phrase, course().locale);
            else if (action === 'toggle-save') {
                state.saved = await profileAPI('bookmarks', 'PUT', { questionId: id, saved: !state.saved.includes(id) });
                await render();
            }
            else if (action === 'create-profile') {
                const field = dialog.querySelector<DomControl>('[name="profile-name"]'), name = field.value.trim();
                if (!name) {
                    notify('Bạn chưa nhập tên người học.');
                    field.focus();
                    return;
                }
                if (profiles.some(p => p.name.trim().normalize('NFC').toLocaleLowerCase() === name.normalize('NFC').toLocaleLowerCase())) {
                    notify('Tên này đã có trong danh sách người học. Chọn người đó hoặc nhập tên khác.');
                    field.focus();
                    return;
                }
                const p = await api('/profiles', 'POST', { name });
                field.value = '';
                dialog.querySelector<DomControl>('#new-profile').open = false;
                profiles = await api('/profiles');
                await activate(p.id);
                openPreferences();
                notify('Đã thêm người học.');
            }
            else if (action === 'backup') {
                const snapshot = await api('/backup');
                const url = URL.createObjectURL(new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' })), a = document.createElement('a');
                a.href = url;
                a.download = `aucora-progress-${localDate()}.json`;
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            }
            else if (action === 'migration-receipt') {
                const receipts = await api('/migration-receipts');
                dialog.querySelector<DomControl>('#migration-receipt').textContent = receipts.length ? receipts.map(r => `Hồ sơ ${profiles.find(p => p.id === r.profileId)?.name || r.profileId}: ${r.attempts} lượt, ${r.bookmarks} câu lưu; ${r.verified ? 'đã xác minh' : 'cần đối chiếu'}; ${r.rejected.length} mục không nhập: ${JSON.stringify(r.rejected)}; SHA256 ${r.checksum}`).join('\n') : 'Chưa có dữ liệu cũ cần chuyển.';
            }
            else if (action === 'restore')
                document.querySelector<DomControl>('#restore-file').click();
            else if (action === 'retry-review' && session?.finished) {
                beginQueue(session.results.filter(r => !r.correct || r.hinted).map(r => r.question));
            }
            else if (session && !session.finished) {
                if (action === 'hint' && !session.answered && session.mode !== 'diagnostic') {
                    session.hinted = true;
                    await render();
                }
                else if (action === 'transcript' && session.mode !== 'diagnostic') {
                    session.transcript = !session.transcript;
                    if (session.transcript && !session.answered)
                        session.hinted = true;
                    await render();
                }
                else if (action === 'speed') {
                    session.speed = session.speed === 0.65 ? 1 : 0.65;
                    if (audioElement)
                        audioElement.playbackRate = session.speed;
                    await render();
                }
                else if (action === 'repeat-audio') {
                    session.repeat = !session.repeat;
                    await render();
                }
                else if (action === 'audio')
                    playBound(session.queue[session.index].id, session.queue[session.index].audio);
                else if (action === 'check')
                    await checkAnswer();
                else if (action === 'token' && !session.answered) {
                    const t = session.queue[session.index].tokens[Number(button.dataset.index)];
                    session.response = (session.response || '') + (course().code === '中' ? '' : session.response ? ' ' : '') + t;
                    await render();
                }
                else if (action === 'clear-answer' && !session.answered) {
                    session.response = '';
                    await render();
                }
                else if (action === 'next' && session.answered) {
                    stopAudio();
                    if (session.index + 1 === session.queue.length)
                        session.finished = true;
                    else {
                        session.index++;
                        session.response = null;
                        session.answered = false;
                        session.hinted = false;
                        session.transcript = false;
                        session.attemptId = newAttemptId();
                    }
                    await render();
                    window.scrollTo(0, 0);
                    main.focus({ preventScroll: integrated });
                }
            }
        }));
        listen(document, 'change', event => run(async () => {
            if (event.target.name === 'answer' && session && !session.answered) {
                session.response = Number(event.target.value);
                lesson();
            }
            if (event.target.name === 'language')
                fillLevels(event.target.value, event.target.value === 'en' ? 'pre-a1' : 'pinyin-foundation');
            if (event.target.name === 'profile') {
                await activate(event.target.value);
                openPreferences();
            }
            if (event.target.id === 'restore-file' && event.target.files[0]) {
                const file = event.target.files[0];
                try {
                    if (file.size > 20 * 1024 * 1024)
                        throw Error('Sao lưu vượt 20 MB');
                    const restored = await api('/restore', 'POST', JSON.parse(await file.text()));
                    profiles = await api('/profiles');
                    if (restored[0])
                        await activate(restored[0].id);
                    openPreferences();
                    notify('Đã lấy lại tiến độ cho người học mới; tiến độ đang có vẫn được giữ.');
                }
                finally {
                    event.target.value = '';
                }
            }
        }));
        listen(document, 'input', event => {
            if (event.target.name === 'typed-answer' && session && !session.answered) {
                session.response = event.target.value;
                lesson();
            }
        });
        listen(document, 'keydown', event => {
            if (event.target.id === 'profile-name' && event.key === 'Enter') {
                event.preventDefault();
                dialog.querySelector<DomControl>('[data-action="create-profile"]').click();
            }
        });
        listen(document, 'submit', event => {
            if (event.target.id === 'library-search') {
                event.preventDefault();
                libraryQuery = String(new FormData(event.target).get('query') || '').trim().slice(0, 120);
                page = 0;
                run(render);
            }
        });
        listen(document.querySelector<DomControl>('#preferences-form'), 'submit', event => { event.preventDefault(); run(async () => { const data = new FormData(event.target); await profileAPI('preferences', 'PUT', { language: data.get('language'), goal: data.get('goal'), level: data.get('level') }); profiles = await api('/profiles'); await activate(profileId); dialog.close(); notify('Đã lưu cài đặt học tập.'); }); });
        const uninstallNavigation=installScreenNavigation('aucora',integrated,()=>{stopAudio();page=0;libraryQuery='';run(render);window.scrollTo(0,0);main.focus({preventScroll:integrated});});
        lifecycle.signal.addEventListener('abort',uninstallNavigation,{once:true});
        async function boot() {
            setView((<><section className="empty-state"><p>Đang mở giáo trình local…</p></section></>));
            try {
                const authInfo = await api('/auth/me');
                study4Enabled = !!authInfo.study4Enrolled;
                setSecured(authInfo.enabled);
                setAccountEmail(authInfo.email || null);
                [catalog, profiles, audioMap] = await Promise.all([api('/catalog'), api('/profiles'), api('/audio-map')]);
                let active;
                try {
                    active = localStorage.getItem('aucora-active-profile');
                }
                catch { }
                try {
                    const raw = localStorage.getItem('aucora-v1');
                    if (raw && !authInfo.enabled) {
                        const old = JSON.parse(raw), report = await api('/migrate-v1', 'POST', old);
                        profiles = await api('/profiles');
                        if (!active)
                            active = report.profileId;
                        notify(report.verified ? 'Đã xác minh và giữ tiến độ cũ. Bản aucora-v1 gốc vẫn còn.' : `Đã giữ dữ liệu gốc; ${report.rejected.length} mục cũ cần đối chiếu trong biên nhận migration.`);
                    }
                }
                catch (e) {
                    notify('Chưa chuyển được dữ liệu cũ, bản gốc vẫn còn: ' + e.message);
                }
                profileId = profiles.some(p => p.id === active) ? active : profiles[0].id;
                state = await profileAPI('state');
                fillLevels(state.preferences.language, state.preferences.level);
                initControls(dialog);
                await activate(profileId, { preserveRoute: true });
            }
            catch (e) {
                setView((<><section className="empty-state"><h1>Chưa kết nối được kho local</h1><p>{escape(e.message)}</p><p>Chạy server bằng Node 24.22 trở lên rồi tải lại trang.</p></section></>));
            }
        }
        boot();
        function dictionaryForm() { return (<><section className="material-section"><h2>Tra từ điển</h2><p className="muted">{course().code === "EN" ? "CMUdict: k\u00FD hi\u1EC7u ARPAbet gi\u1ECDng M\u1EF9, kh\u00F4ng ph\u1EA3i IPA Anh\u2013Anh c\u1EE7a b\u00E0i gi\u1EA3ng." : "CC-CEDICT: Pinyin ghi thanh b\u1EB1ng s\u1ED1, ngh\u0129a ti\u1EBFng Anh; ch\u01B0a ph\u1EA3i l\u1EDDi gi\u1EA3i ti\u1EBFng Vi\u1EC7t."}</p><form id="dictionary-form" className="library-search"><label htmlFor="dictionary-query">{course().code === "EN" ? "Nh\u1EADp m\u1ED9t t\u1EEB ti\u1EBFng Anh" : "Nh\u1EADp ch\u1EEF H\u00E1n gi\u1EA3n th\u1EC3 ho\u1EB7c ph\u1ED3n th\u1EC3"}</label><div><input id="dictionary-query" name="word" maxLength={80} required={true}/><button className="secondary" type="submit">Tra từ</button></div></form><DictionaryResult /></section></>); }
        listen(document, 'submit', event => {
            if (event.target.id !== 'dictionary-form')
                return;
            event.preventDefault();
            run(async () => {
                const source = state.preferences.language === 'en' ? 'cmudict' : 'cc-cedict', q = String(new FormData(event.target).get('word') || '').trim();
                const data = await api('/dictionary?' + new URLSearchParams({ source, q }));
                const box = document.querySelector<DomControl>('#dictionary-result');
                if (!box)
                    return;
                setDictionary((<><p>{escape(data.notice)}</p>{data.items.length ? data.items.map((w, rowIndex) => keyedNode((<><p><strong>{escape(w.word || w.simplified)}</strong> {escape(w.arpabet || w.pinyin)}<br />{escape(w.glosses?.join("; ") || "")}</p></>), rowIndex)) : (<><p>Không tìm thấy mục từ khớp chính xác.</p></>)}<a href={source === "cmudict" ? "https://github.com/cmusphinx/cmudict" : "https://cc-cedict.org/editor/editor.php?handler=Download"} target="_blank" rel="noopener">Nguồn và giấy phép từ điển</a></>));
            });
        });
        function pathView(rows) { setView((<>{header("L\u1ED9 tr\u00ECnh h\u1ECDc", `${course().name} · ${rows.filter(l => l.completed).length}/${rows.length} bài đạt bài kiểm tra nội bộ`)}{learningLinks()}<p className="form-note">Có thể đọc bài giảng trước. Hoàn thành bài tiên quyết để kiểm tra cả bài tiếp theo. Luyện tập vẫn giúp ôn từng điểm. Chưa xác nhận CEFR/HSK/TOEIC.</p><div className="material-grid">{rows.map((l, i) => keyedNode((<><article className="material-card"><span className="subtle-label">{i + 1} · {l.completed ? "\u0110\u00E3 \u0111\u1EA1t b\u00E0i ki\u1EC3m tra" : l.locked ? "C\u1EA7n b\u00E0i tr\u01B0\u1EDBc" : "S\u1EB5n s\u00E0ng luy\u1EC7n"}</span><h2>{escape(l.title)}</h2><p>{escape(l.summary)}</p>{l.locked ? (<><p className="form-note">Cần hoàn thành: {escape(l.missingPrerequisites.map(id => catalog.objectives.find(o => o.id === id)?.title || id).join("; "))}</p></>) : ""}<button className="secondary" data-action="path-study" data-id={l.id} data-level={l.level}>Đọc bài giảng</button></article></>), i))}</div></>)); }
        function reviewView(data) { setView((<>{header("\u00D4n t\u1EADp h\u00F4m nay", `${course().name} · ${data.total} câu đến hạn hôm nay`)}{learningLinks()}<section className="curriculum-intro"><h2>Nhớ lại sau một khoảng nghỉ</h2><p>Đúng và không gợi ý: ôn sau 1 ngày, 3 ngày, rồi tăng khoảng nghỉ. Sai: quay lại hôm nay. Dùng gợi ý: ôn ngày mai. Làm lại sớm không tự đẩy hạn ôn xa hơn.</p><small>Lịch này hỗ trợ luyện tập, chưa phải mô hình đo thành thạo đã được kiểm định.</small></section>{data.items.length ? (<><button className="primary" data-action="review-start">Bắt đầu ôn các câu đến hạn</button></>) : (<><p>Chưa có câu đến hạn. Các câu mới làm sẽ được đưa vào lịch ôn riêng cho hồ sơ.</p></>)}<div className="lesson-list">{data.items.map((q, rowIndex) => keyedNode((<><article className="lesson-row"><span className="row-title"><strong>{escape(q.prompt)}</strong><small>{escape(q.topic)} · Hạn {escape(q.due)}</small></span></article></>), rowIndex))}</div></>)); }
        function libraryView(data) { setView((<>{header("Tra c\u1EE9u v\u00E0 \u00F4n b\u00E0i", `${course().name} · ${levelLabel()}`)}{learningLinks()}<div className="tabs">{[["lexemes", "T\u1EEB v\u1EF1ng"], ["grammar", "Ng\u1EEF ph\u00E1p"], ["passages", "Nghe v\u00E0 \u0111\u1ECDc"]].map(([id, label], rowIndex) => keyedNode((<><button data-action="library-kind" data-type={id} className={libraryKind === id ? "selected" : ""} aria-pressed={libraryKind === id}>{label}</button></>), rowIndex))}</div>{searchForm({ lexemes: "T\u00ECm t\u1EEB v\u1EF1ng", grammar: "T\u00ECm ng\u1EEF ph\u00E1p", passages: "T\u00ECm b\u00E0i nghe ho\u1EB7c b\u00E0i \u0111\u1ECDc" }[libraryKind])}<p className="library-count">{data.total} mục · Trang {page + 1}</p><div className="saved-list">{data.items.map((x, rowIndex) => keyedNode((<><article className="saved-card"><p className="subtle-label">{escape(x.lessonTitle)}</p><h2>{escape(x.headword || x.title || (x.kind === "listening" ? "B\u00E0i nghe" : "B\u00E0i \u0111\u1ECDc"))}</h2>{libraryKind === "lexemes" ? (<><p className="pinyin">{escape(x.pronunciation)}</p><p>{escape(x.meaningVi)}</p>{x.examples.map((e, rowIndex) => keyedNode((<><p>{lines(e.text)}<br /><span className="muted">{escape(e.translationVi)}</span></p></>), rowIndex))}</>) : libraryKind === "grammar" ? (<><p><strong>{escape(x.form)}</strong></p><p>{escape(x.usage)}</p><p>Ngoại lệ: {escape(x.exceptions || "Ch\u01B0a b\u1ED5 sung")}</p><p>Lỗi thường gặp: {escape(x.commonErrorsVi)}</p></>) : (<><p>{lines(x.text)}</p>{x.pinyin ? (<><p className="pinyin">{lines(x.pinyin)}</p></>) : ""}<p className="muted">{lines(x.translationVi)}</p></>)}{audioMap[x.id] ? (<><button className="secondary" data-action="audio-binding" data-id={x.id}>Nghe audio local {libraryKind === "lexemes" ? "c\u00E2u v\u00ED d\u1EE5" : ""}</button><small>Giọng tổng hợp, chưa có người duyệt.</small></>) : libraryKind === "passages" ? (<><p className="form-note">Chưa có audio local cho mục này; có thể đọc lời thoại/bản dịch.</p></>) : ""}<a className="text-button" href={routeUrl('resources/'+String(x.lessonId))}>Mở bài liên quan</a></article></>), rowIndex))}</div><div className="summary-actions">{page ? (<><button className="secondary" data-action="previous-page">Trang trước</button></>) : ""}{(page + 1) * 12 < data.total ? (<><button className="secondary" data-action="next-page">Trang sau</button></>) : ""}</div></>)); }
        function playBound(id: string, fallback: string, index?: number, options: {
            rate?: number;
            repeat?: boolean;
        } = {}) {
            const binding = audioMap[id], url = Number.isInteger(index) ? binding?.segments[index] : binding?.url;
            if (!url) {
                if (fallback)
                    speak(fallback, course().locale, session?.speed || 1);
                else
                    notify('Chưa có file audio local cho mục này.');
                return;
            }
            stopAudio();
            const active = new Audio(url);
            active.hidden = true;
            active.id = 'local-audio';
            document.body.append(active);
            audioElement = active;
            setAudioStatus('');
            active.onplaying = () => setAudioStatus('Đang phát audio local trên máy.');
            active.playbackRate = options.rate ?? session?.speed ?? 1;
            active.onended = () => {
                setAudioStatus('Đã phát xong audio local.');
                if (audioElement === active && (options.repeat ?? session?.repeat)) {
                    active.currentTime = 0;
                    active.play().catch(() => notify('Không phát được audio lặp lại.'));
                }
            };
            active.onerror = () => notify('Không mở được audio local. Có thể đọc lời thoại và bản dịch.');
            active.play().catch(() => notify('Chưa phát được âm thanh. Bấm nghe lại hoặc mở lời thoại.'));
        }
        return () => { lifecycle.abort(); clearTimeout(toastTimer); stopAudio(); };
    }, []);
    useEffect(()=>{const title=mainRef.current?.querySelector('h1')?.textContent;document.title=browserTitle('aucora',title||undefined);},[view]);
    const learningNavigation = <nav className={integrated ? 'faedra-context-links' : undefined} aria-label={integrated ? 'Điều hướng Aucora' : 'Điều hướng chính'}>
      <a href={routeUrl('home')} data-nav="home" className={activeRoute === 'home' ? 'active' : ''} aria-current={activeRoute === 'home' ? 'page' : undefined}><span>{icon('home')}</span>Học mỗi ngày</a>
      <a href={routeUrl('practice')} data-nav="practice" className={activeRoute === 'practice' ? 'active' : ''} aria-current={activeRoute === 'practice' ? 'page' : undefined}><span>{icon('layers')}</span>Luyện tập</a>
      <a href={routeUrl('resources')} data-nav="resources" className={activeRoute === 'resources' ? 'active' : ''} aria-current={activeRoute === 'resources' ? 'page' : undefined}><span>{icon('book')}</span>Bài học</a>
      <a href={routeUrl('notebook')} data-nav="notebook" className={activeRoute === 'notebook' ? 'active' : ''} aria-current={activeRoute === 'notebook' ? 'page' : undefined}><span>{icon('bookmark')}</span>Sổ tay của tôi</a>
      <a href={routeUrl('progress')} data-nav="progress" className={activeRoute === 'progress' ? 'active' : ''} aria-current={activeRoute === 'progress' ? 'page' : undefined}><span>{icon('chart')}</span>Tiến bộ</a>
    </nav>;
    return <SelectProvider><Dictionary.Provider value={dictionary}><AudioMessage.Provider value={audioStatus}><>
  <a className="skip-link" href="#main">Đến nội dung học</a>
  {integrated ? <>
    {navigationTarget && createPortal(learningNavigation, navigationTarget)}
    {toolsTarget && createPortal(<WorkspaceTools><button type="button" data-action="preferences">Cài đặt học tập</button>{accountEmail && <WorkspaceAvatar email={accountEmail}/>}</WorkspaceTools>, toolsTarget)}
  </> : <aside className="sidebar" aria-label="Thanh bên">
    <a href={routeUrl('home')} className="brand" aria-label="Aucora, trang chủ"><img src={appPath('/assets/emblem.webp')} alt="" width="58" height="58"/><span className="brand-copy"><span className="brand-name">Aucora</span><span className="brand-caption">Ngôn ngữ &amp; tri thức</span></span></a>
    <p className="brand-line">Hệ sinh thái Faedra</p>
    <div className="workspace"><span className="language-mark" id="sidebar-language">{shell.code}</span><div><strong id="sidebar-course">{shell.name}</strong><small id="sidebar-goal">{shell.goal}</small></div><button className="icon-button" data-action="preferences" aria-label="Đổi ngôn ngữ học" title="Đổi ngôn ngữ học">{icon("chevrons")}</button></div>
    {learningNavigation}
    <div className="sidebar-bottom"><ThemeToggle/>
      <div className="small-reminder"><span>{icon("book")}</span><p>Đọc tài liệu theo chủ đề,<br />rồi luyện để kiểm tra mức hiểu.</p></div>
      <button className="settings-button" data-action="preferences"><span>{icon("settings")}</span>Cài đặt học tập</button>
      <div className="profile"><span className="avatar">B</span><div><strong>{shell.profile}</strong><small>Lưu trong SQLite local</small></div><span className="local-dot" title="Dữ liệu lưu trong trình duyệt"></span></div>
    </div>
  </aside>}
  {!integrated && <div className="mobile-header"><ThemeToggle/><a href={routeUrl('home')} aria-label="Aucora, trang chủ"><img src={appPath('/assets/emblem.webp')} alt="" width="42" height="42"/><span className="brand-copy"><span className="brand-name">Aucora</span><span className="brand-caption">Ngôn ngữ &amp; tri thức</span></span></a><button className="icon-button" data-action="preferences" aria-label="Cài đặt học tập">{icon("settings")}</button></div>}
  <main id="main" className="aucora-view" data-view={shell.route} tabIndex={-1} ref={mainRef}>{view}<AudioStatus /></main>
  {!integrated && <nav className="mobile-nav" aria-label="Điều hướng trên điện thoại">
    <a href={routeUrl('home')} data-nav="home" className={activeRoute === "home" ? "active" : ""} aria-current={activeRoute === "home" ? "page" : undefined}><span>{icon("home")}</span><span>Học</span></a><a href={routeUrl('practice')} data-nav="practice" className={activeRoute === "practice" ? "active" : ""} aria-current={activeRoute === "practice" ? "page" : undefined}><span>{icon("layers")}</span><span>Luyện</span></a><a href={routeUrl('resources')} data-nav="resources" className={activeRoute === "resources" ? "active" : ""} aria-current={activeRoute === "resources" ? "page" : undefined}><span>{icon("book")}</span><span>Bài học</span></a><a href={routeUrl('notebook')} data-nav="notebook" className={activeRoute === "notebook" ? "active" : ""} aria-current={activeRoute === "notebook" ? "page" : undefined}><span>{icon("bookmark")}</span><span>Sổ tay</span></a><a href={routeUrl('progress')} data-nav="progress" className={activeRoute === "progress" ? "active" : ""} aria-current={activeRoute === "progress" ? "page" : undefined}><span>{icon("chart")}</span><span>Tiến bộ</span></a>
  </nav>}
  <dialog ref={dialogRef} id="preferences" aria-labelledby="preferences-title">
    <form id="preferences-form">
      <div className="preferences-header">
      <div className="section-heading"><h2 id="preferences-title">Cài đặt học tập</h2><button type="button" className="icon-button" data-action="close-preferences" aria-label="Đóng">{icon("close")}</button></div>
      <p className="muted">Chọn người học, ngôn ngữ và nội dung muốn học. Mỗi người được lưu tiến độ riêng.</p>
      </div>
      <div className="preferences-scroll">
      <div id="profile-field">
      <label id="profile-label" htmlFor="profile">Ai đang học?</label><Select id="profile" name="profile"></Select>
      </div>
      <details className="preferences-extra" id="new-profile" hidden={secured}>
      <summary>Thêm người học</summary>
      <label id="profile-name-label" htmlFor="profile-name">Tên người học mới</label><input id="profile-name" name="profile-name" maxLength={60} placeholder="Ví dụ: An, Bình, Mẹ"/><button type="button" className="text-button" data-action="create-profile">Thêm vào danh sách</button>
      </details>
      <label id="language-label" htmlFor="language">Bạn muốn học ngôn ngữ nào?</label><Select name="language" id="language"><option value="en">Tiếng Anh</option><option value="zh">Tiếng Trung</option></Select>
      <label id="level-label" htmlFor="level">Bạn muốn học từ đâu?</label><Select name="level" id="level"></Select>
      <p id="level-note" className="form-note"></p>
      <details className="preferences-extra">
      <summary>Cách học và sao lưu</summary>
      <label id="goal-label" htmlFor="goal">Bạn học để làm gì?</label><Select name="goal" id="goal"><option value="both" data-note="Kết hợp tình huống thực tế và kiến thức thi">Giao tiếp và luyện thi</option><option value="communication" data-note="Ưu tiên nghe hiểu và cách diễn đạt">Giao tiếp hằng ngày</option><option value="exam" data-note="Ưu tiên cấu trúc và bài tập theo kỳ thi">Luyện thi</option></Select>
      <p className="form-note">Kết quả thực hành chưa quy đổi sang CEFR, TOEIC hoặc cấp HSK.</p>
      <div className="summary-actions"><button type="button" className="text-button" data-action="backup">Sao lưu tiến độ</button><button type="button" className="text-button" data-action="restore" hidden={secured}>Lấy lại tiến độ từ file</button></div>
      <button type="button" className="text-button" data-action="migration-receipt" hidden={secured}>Xem dữ liệu từ phiên bản cũ</button><p id="migration-receipt" className="form-note" role="status"></p>
      <input id="restore-file" type="file" accept="application/json,.json" hidden={true}/>
      </details>
      </div>
      <div className="preferences-footer">
      <p id="preferences-status" role="status" aria-live="polite"></p>
      <div className="preferences-actions">
        {secured && <button type="button" className="secondary" data-action="logout">Đăng xuất</button>}
        <button className="primary full" type="submit">Lưu thay đổi</button>
      </div>
      </div>
    </form>
  </dialog>
  <div id="toast" role="status" aria-live="polite"></div>

    </></AudioMessage.Provider></Dictionary.Provider></SelectProvider>;
}
