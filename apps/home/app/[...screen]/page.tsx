import {notFound} from 'next/navigation';
import {validScreen} from '@faedra/navigation/browser';
import Faedra from '../../components/faedra';
export default async function Page({params}:{params:Promise<{screen:string[]}>}){
  const {screen}=await params;if(!validScreen('home',screen.join('/')))notFound();
  return <Faedra/>;
}
