import {notFound,redirect} from 'next/navigation';
import {validScreen} from '@faedra/navigation/browser';
import Faedra from '../../components/faedra';
import AccountMenu from '../../components/account-menu';
export default async function Page({params}:{params:Promise<{screen:string[]}>}){
  const {screen}=await params;if(!validScreen('home',screen.join('/')))notFound();
  if(process.env.FAEDRA_INTEGRATED==='1'&&screen.join('/')==='tasks')redirect('/solora/inbox');
  return <Faedra accountMenu={process.env.FAEDRA_INTEGRATED==='1'?<AccountMenu/>:undefined}/>;
}
