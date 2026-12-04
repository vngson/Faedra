const icons = {
    home: (<><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"></path></>),
    layers: (<><path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"></path></>),
    bookmark: (<><path d="M6 4h12v17l-6-4-6 4z"></path></>),
    chart: (<><path d="M4 3v17h17M8 15l4-5 4 3 5-8"></path></>),
    settings: (<><path d="M4 7h16M4 17h16"></path><circle cx="9" cy="7" r="3" fill="currentColor" stroke="none"></circle><circle cx="15" cy="17" r="3" fill="currentColor" stroke="none"></circle></>),
    chevrons: (<><path d="m8 8 4-4 4 4M8 16l4 4 4-4"></path></>),
    sprout: (<><path d="M12 21v-9C5 13 3 8 4 4c5-1 9 2 8 8 0-6 4-9 8-8 1 5-2 9-8 8"></path></>),
    play: (<><path d="m9 5 11 7-11 7z"></path></>),
    headphones: (<><path d="M4 14v-3a8 8 0 0 1 16 0v3M4 12h3v8H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2Zm16 0h-3v8h3a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2Z"></path></>),
    clock: (<><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></>),
    check: (<><path d="m5 12 4 4L19 6"></path></>),
    close: (<><path d="m6 6 12 12M18 6 6 18"></path></>),
    back: (<><path d="m14 5-7 7 7 7M7 12h14"></path></>),
    book: (<><path d="M3 4c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2zM12 6v15"></path></>),
    search: (<><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 5 5"></path></>),
    volume: (<><path d="M4 9h4l5-4v14l-5-4H4zM17 8a6 6 0 0 1 0 8M20 5a10 10 0 0 1 0 14"></path></>),
};
const icon = name => (<><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name] || icons.book}</svg></>);

export default icon;
