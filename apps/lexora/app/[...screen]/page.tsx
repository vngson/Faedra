import {notFound} from 'next/navigation';
import {validScreen} from '@faedra/navigation/browser';
import Lexora from '../../src/lexora';
export default async function Page({params}:{params:Promise<{screen:string[]}>}){
  const {screen}=await params;if(!validScreen('lexora',screen.join('/')))notFound();
  return <Lexora/>;
}
