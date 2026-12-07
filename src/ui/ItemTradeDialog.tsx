import { HeroPortrait, ItemIcon, RunSheetButton } from './RunSheet';
import { BuffText } from './BuffText';
import type { WorldSnapshot } from '../scene/GameCanvas';
import { RyuCost } from './RyuCost';

export function tradeAction(action: 'sell' | 'reroll' | 'exit') {
  window.dispatchEvent(new CustomEvent('shinobi-trade', { detail: action }));
}

export function ItemTradeDialog({ choice, money, onSheet }: { choice: NonNullable<WorldSnapshot['choice']>; money: number; onSheet:()=>void }) {
  const merchant = choice.level === -8;
  const title = merchant ? 'Mercador de itens' : 'Prêmio da Tsunade';
  const choose = (offer: NonNullable<WorldSnapshot['choice']>['cards'][number], clickCount: number) => window.dispatchEvent(new CustomEvent('shinobi-choose', { detail: { offer, clickCount } }));
  return <div className="level-choice-backdrop">
    <section className="level-choice" role="dialog" aria-label={title}>
      <aside className="choice-npc">{merchant?<span role="img" aria-label="Barraca do Mercador" className="merchant-portrait"/>:<HeroPortrait id="tsunade"/>}</aside>
      <div className="level-choice-title">
        <h1>{title}</h1>
        <p>{merchant ? <>Saldo <RyuCost value={money}/> · preços fixos até roletar outro estoque</> : 'Pegue a recompensa ou venda pelo valor indicado.'}</p>
      </div>
      <div className="level-choice-cards" style={{ gridTemplateColumns: `repeat(${choice.cards.length},minmax(0,1fr))` }}>
        {choice.cards.map((card, index) => <button key={card.id} className={`level-choice-card rarity-${card.rarity.toLowerCase()}`}
          onClick={event => choose(card, event.detail)} disabled={!!card.disabled}>
          <div className="choice-art"><small>{card.rarity}</small>{card.kind === 'item' ? <ItemIcon name={card.name}/> : <span>—</span>}</div>
          <div className="choice-copy">
            <h2>{card.name}</h2><p><BuffText text={card.description}/></p>
            {card.price !== undefined && <RyuCost value={card.price} available={money}/>}
            {card.disabled && <p>{card.disabled}</p>}
            {!card.disabled && <kbd>{merchant ? index + 1 : 'E'}</kbd>}
          </div>
        </button>)}
      </div>
      <div className="reward-actions">
        {merchant ? <>
          <button disabled={(choice.rerollCost ?? Infinity) > money} onClick={() => tradeAction('reroll')}>Roletar {choice.rerollCost===undefined?'…':<RyuCost value={choice.rerollCost} available={money}/>} <kbd>F</kbd></button>
          <button onClick={() => tradeAction('exit')}>Sair <kbd>Esc</kbd></button>
        </> : <>
          <button onClick={event => choose(choice.cards[0], event.detail)}>Pegar <kbd>E</kbd></button>
          <button onClick={() => tradeAction('sell')}>Vender {choice.sale===undefined?'…':<RyuCost value={choice.sale} signed/>} <kbd>V</kbd></button>
        </>}
        <RunSheetButton onClick={onSheet}/>
      </div>
    </section>
  </div>;
}
