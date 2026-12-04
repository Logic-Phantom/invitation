'use client';

import { ACCOUNTS, type AccountItem } from '../config';
import { copyText } from '../lib/client';

function Group({ title, items, open }: { title: string; items: AccountItem[]; open?: boolean }) {
  return (
    <details open={open}>
      <summary>{title}</summary>
      {items.map((a) => (
        <div className="item" key={`${a.role}-${a.name}`}>
          <div>
            <div className="who">
              {a.role} {a.name}
            </div>
            <div className="num">
              {a.bank} {a.number}
            </div>
          </div>
          <button
            type="button"
            className="chip-btn"
            onClick={() => copyText(`${a.bank} ${a.number}`, '계좌번호가 복사되었습니다')}
            aria-label={`${a.role} ${a.name} 계좌번호 복사`}
          >
            복사
          </button>
        </div>
      ))}
    </details>
  );
}

export default function Account() {
  return (
    <section className="center tint">
      <div className="rv">
        <div className="label">With heart</div>
        <h2 className="h">마음 전하실 곳</h2>
        <p className="acc-intro">
          참석이 어려우신 분들을 위해 기재했습니다.
          <br />
          너그러운 마음으로 양해 부탁드립니다.
        </p>
      </div>
      <div className="acc rv">
        <Group title="신랑측" items={ACCOUNTS.groom} />
        <Group title="신부측" items={ACCOUNTS.bride} />
      </div>
    </section>
  );
}
