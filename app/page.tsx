import Account from './components/Account';
import Bgm from './components/Bgm';
import Cover from './components/Cover';
import Gallery from './components/Gallery';
import Greeting from './components/Greeting';
import Location from './components/Location';
import RevealObserver from './components/RevealObserver';
import Share from './components/Share';
import Toast from './components/Toast';
import Together from './components/Together';
import WeddingDate from './components/WeddingDate';
import { COUPLE } from './config';

export default function Home() {
  return (
    <main className="page">
      <Cover />
      <Greeting />
      <Together />
      <WeddingDate />
      <Gallery />
      <Location />
      <Account />
      <Share />
      <footer>
        <div className="ty">Thank you</div>
        <p>
          {COUPLE.groom.firstName} &amp; {COUPLE.bride.firstName}
        </p>
      </footer>
      <Bgm />
      <Toast />
      <RevealObserver />
    </main>
  );
}
