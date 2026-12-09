import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Checkbox, Fieldset, Flex, Grid, GridItem, Radio } from '../../src/system';
import '../../src/system/styles.css';

const longHint = 'Nothing on this card is implemented yet. Its plan takes in this change, and the plan it replaces is kept as an earlier version.';

createRoot(document.getElementById('root')!).render(<StrictMode>
  <main style={{ display: 'grid', gap: 32, padding: 24 }}>
    <h1>Radio fixture</h1>
    <div data-testid="narrow" style={{ inlineSize: 320 }}>
      <Fieldset legend="Card for this change">
        <Grid columns={1} gap={3}>
          <GridItem><Radio name="target" value="new" label="Create a new card" hint="Start a new card linked to this one." /></GridItem>
          <GridItem><Radio name="target" value="plan" label="Add to the card's plan" hint={longHint} /></GridItem>
        </Grid>
      </Fieldset>
    </div>
    <div data-testid="flex-row" style={{ inlineSize: 320 }}>
      <Flex align="start" gap={2}><Radio name="flexed" value="one" label="Add to the card's plan" hint={longHint} /></Flex>
    </div>
    <div data-testid="single" style={{ display: 'flex', gap: 24 }}>
      <Checkbox label="Single line checkbox" />
      <Radio name="single" value="one" label="Single line radio" />
    </div>
    <div data-testid="states" style={{ display: 'flex', gap: 24 }}>
      <Radio name="states" value="hidden" label="Hidden label radio" hideLabel />
      <Radio name="states" value="off" label="Disabled radio" disabled />
    </div>
  </main>
</StrictMode>);
