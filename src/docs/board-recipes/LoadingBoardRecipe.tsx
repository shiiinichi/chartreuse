import { Card, Skeleton, Swimlane, SwimlaneGroup } from '../../system';

/** A task card shape: a title line, a shorter second line, and a footer line. */
function TaskCardPlaceholder() {
  return <Card aria-hidden="true">
    <div style={{ display: 'grid', gap: 'var(--cr-space-2)' }}>
      <Skeleton style={{ inlineSize: '85%' }} />
      <Skeleton style={{ inlineSize: '60%' }} />
      <Skeleton style={{ inlineSize: '40%', marginBlockStart: 'var(--cr-space-2)' }} />
    </div>
  </Card>;
}

export function LoadingBoardRecipe() {
  return <SwimlaneGroup label="Loading board" laneWidth={256}>
    {[3, 2, 1].map((cards, lane) => <Swimlane key={lane} loading>
      {Array.from({ length: cards }, (_, card) => <TaskCardPlaceholder key={card} />)}
    </Swimlane>)}
  </SwimlaneGroup>;
}
