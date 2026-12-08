import {afterEach,describe,expect,it,vi} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
const state=vi.hoisted(()=>({theme:'system',mounted:true,setTheme:vi.fn()}));
vi.mock('next-themes',()=>({useTheme:()=>state,ThemeProvider:({children}:{children:React.ReactNode})=>children}));
vi.mock('react',async original=>({...await original<typeof import('react')>(),useSyncExternalStore:()=>state.mounted}));
import {ThemeProvider,ThemeToggle} from '@faedra/navigation/theme';

afterEach(()=>{state.mounted=true;state.theme='system';vi.clearAllMocks()});
describe('ecosystem appearance',()=>{
  it.each([['light','dark','Sáng'],['dark','system','Tối'],['system','light','Theo hệ thống']])('switches %s to %s with an accessible label', (current,next,label)=>{
    state.theme=current;
    const button=ThemeToggle({});
    expect(button.props['aria-label']).toContain(label);
    expect(button.props.disabled).toBe(false);
    button.props.onClick();
    expect(state.setTheme).toHaveBeenCalledWith(next);
  });
  it('renders the same disabled placeholder before hydration regardless of saved choice',()=>{
    state.mounted=false;
    state.theme='dark';const dark=renderToStaticMarkup(ThemeToggle({}));
    state.theme='light';expect(renderToStaticMarkup(ThemeToggle({}))).toBe(dark);
    expect(dark).toContain('disabled');
  });
  it('shares the existing preference key and responds to OS and other-tab changes via next-themes',()=>{
    const provider=ThemeProvider({children:'content'});
    expect(provider.props).toMatchObject({storageKey:'theme',attribute:'class',defaultTheme:'system',enableSystem:true,disableTransitionOnChange:true});
  });
  it('preserves English labels for standalone Perlora',()=>{
    state.theme='dark';
    expect(ThemeToggle({language:'en',labels:{light:'Light',dark:'Dark',system:'System'}}).props['aria-label']).toBe('Theme Dark. Switch to System');
  });
});
