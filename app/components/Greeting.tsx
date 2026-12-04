import { COUPLE, MEDIA } from '../config';

export default function Greeting() {
  const { groom, bride } = COUPLE;
  return (
    <section className="center">
      <div className="rv">
        <div className="label">Invitation</div>
        <h2 className="h">소중한 분들을 초대합니다</h2>
      </div>
      {MEDIA.greetingImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="letter-img rv" src={MEDIA.greetingImage} alt={MEDIA.greeting.replace(/\n+/g, ' ')} />
      ) : (
        <p className="letter-text rv">{MEDIA.greeting}</p>
      )}
      <div className="family rv">
        <div className="row">
          <span className="parents">
            {groom.father} · {groom.mother}
          </span>
          <span className="rel">의 {groom.relation}</span>
          <span className="name">{groom.firstName}</span>
        </div>
        <div className="row">
          <span className="parents">
            {bride.father} · {bride.mother}
          </span>
          <span className="rel">의 {bride.relation}</span>
          <span className="name">{bride.firstName}</span>
        </div>
      </div>
    </section>
  );
}
