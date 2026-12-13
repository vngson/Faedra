import Faedra from '../components/faedra';
import AccountMenu from '../components/account-menu';
export default function Page() { return <Faedra accountMenu={process.env.FAEDRA_INTEGRATED==='1'?<AccountMenu/>:undefined}/>; }
