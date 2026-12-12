import Icon from '@faedra/navigation/icon';
const names:Record<string,string>={"home": "home", "check": "check", "close": "x", "settings": "sliders", "book": "open-book", "layers": "layers", "bookmark": "bookmark", "chart": "chart", "chevrons": "chevrons", "sprout": "sprout", "play": "play", "headphones": "headphones", "clock": "clock", "back": "back", "search": "search", "volume": "volume"};
export default function icon(name:string){
  return <Icon name={Object.hasOwn(names,name)?names[name]:'open-book'} width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>;
}
