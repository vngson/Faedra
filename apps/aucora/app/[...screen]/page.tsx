import {notFound} from 'next/navigation';
import {validScreen} from '@faedra/navigation/browser';
import Aucora from '../../src/aucora';
export default async function Page({params}:{params:Promise<{screen:string[]}>}){
  const {screen}=await params;if(!validScreen('aucora',screen.join('/')))notFound();
  return <Aucora/>;
}
