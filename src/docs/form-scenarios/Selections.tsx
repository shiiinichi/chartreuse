import { useState } from 'react';
import { Button, Checkbox, Radio, Select, Switch, TextField } from '../../system/components';
import { Fieldset } from '../../system/Fieldset';
import { Grid, GridItem } from '../../system/Grid';
import { ExampleGallery, FormActions, FormScenario, ScenarioForm, formCode } from './shared';
import { Text } from '../../system';

function SelectSizes() {
  const sizes = ['sm', 'md', 'lg'] as const;
  const rowStyle = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 5.5rem', alignItems: 'end', gap: 'var(--cr-space-3)' };
  return <FormScenario title="Select sizes" description="Match the button height for each size. The default is md."
    code={formCode('Button, Select', `export function SelectSizes() {
  const sizes = ['sm', 'md', 'lg'] as const;
  return sizes.map(size => (
    <form key={size} style={{
      display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 5.5rem',
      alignItems: 'end', gap: 'var(--cr-space-3)',
    }}>
      <Select size={size} label={'Priority (' + size + ')'} name="priority" defaultValue="normal">
        <option value="low">Low</option>
        <option value="normal">Normal</option>
        <option value="high">High</option>
      </Select>
      <Button size={size} type="reset" variant="secondary">Reset</Button>
    </form>
  ));
}`)}>
    {sizes.map(size => <ScenarioForm key={size} style={rowStyle}>
      <Select size={size} label={`Priority (${size})`} name="priority" defaultValue="normal">
        <option value="low">Low</option>
        <option value="normal">Normal</option>
        <option value="high">High</option>
      </Select>
      <Button size={size} type="reset" variant="secondary">Reset</Button>
    </ScenarioForm>)}
  </FormScenario>;
}

function PrioritySelection() {
  const [priority, setPriority] = useState('medium');
  return <FormScenario title="Controlled select" description="Keep the selected option value in React state."
    code={formCode("Select, Text", `export function PriorityExample() {
  const [priority, setPriority] = useState('medium');
  return <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
    <Select label="Priority" name="priority" value={priority} onChange={event => setPriority(event.target.value)} hint="Choose the priority for this task.">
      <option value="low">Low</option>
      <option value="medium">Medium</option>
      <option value="high">High</option>
    </Select>
    <Text size="body" style={{ margin: 0 }}>Selected priority: {priority}</Text>
  </div>;
}`, 'useState')}>
    <Select label="Priority" name="priority" value={priority} onChange={event => setPriority(event.target.value)} hint="Choose the priority for this task."><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></Select>
    <Text size="body" className="form-scenario-feedback">Selected priority: {priority}</Text>
  </FormScenario>;
}

function DestinationSelection() {
  const [saved, setSaved] = useState('');
  return <FormScenario title="Grouped options and native validation" description="Use optgroup, a disabled placeholder, a disabled option, and required validation."
    code={formCode("Select, Button, Text", `export function DestinationExample() {
  const [saved, setSaved] = useState('');
  return <form onReset={() => setSaved('')} onSubmit={event => {
    event.preventDefault();
    setSaved(String(new FormData(event.currentTarget).get('destination') || ''));
  }}>
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Select label="Destination workspace" name="destination" defaultValue="" required>
        <option value="" disabled>Choose a workspace…</option>
        <optgroup label="Active workspaces">
          <option value="component-library">Component library</option>
          <option value="sample-app">Sample app</option>
        </optgroup>
        <optgroup label="Unavailable workspaces">
          <option value="archive" disabled>Archive — read only</option>
        </optgroup>
      </Select>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Button type="submit">Use destination</Button>
        <Button type="reset" variant="secondary">Reset destination</Button>
      </div>
      <Text size="body" role="status" style={{ margin: 0 }}>{saved ? 'Saved destination: ' + saved : 'No destination saved yet.'}</Text>
    </div>
  </form>;
}`, 'useState')}>
    <ScenarioForm className="form-scenario-form" aria-label="Destination workspace example" onReset={() => setSaved('')} onSubmit={event => { event.preventDefault(); setSaved(String(new FormData(event.currentTarget).get('destination') || '')); }}>
      <Select label="Destination workspace" name="destination" defaultValue="" required><option value="" disabled>Choose a workspace…</option><optgroup label="Active workspaces"><option value="component-library">Component library</option><option value="sample-app">Sample app</option></optgroup><optgroup label="Unavailable workspaces"><option value="archive" disabled>Archive — read only</option></optgroup></Select>
      <FormActions><Button type="submit">Use destination</Button><Button type="reset" variant="secondary">Reset destination</Button></FormActions>
      <Text size="body" className="form-scenario-feedback" role="status">{saved ? 'Saved destination: ' + saved : 'No destination saved yet.'}</Text>
    </ScenarioForm>
  </FormScenario>;
}

function ReviewerSelection() {
  const [reviewer, setReviewer] = useState('');
  const [error, setError] = useState('Select a reviewer.');
  return <FormScenario title="Application validation error" description="Clear the error when the selected value changes."
    code={formCode('Select', `export function ReviewerExample() {
  const [reviewer, setReviewer] = useState('');
  const [error, setError] = useState('Select a reviewer.');
  return <Select label="Review owner" name="reviewer" value={reviewer} error={error}
    onChange={event => { setReviewer(event.target.value); setError(''); }}>
    <option value="" disabled>Choose a reviewer…</option>
    <option value="alex">Alex Morgan</option>
    <option value="sam">Sam Lee</option>
  </Select>;
}`, 'useState')}>
    <Select label="Review owner" name="reviewer" value={reviewer} error={error} onChange={event => { setReviewer(event.target.value); setError(''); }}><option value="" disabled>Choose a reviewer…</option><option value="alex">Alex Morgan</option><option value="sam">Sam Lee</option></Select>
  </FormScenario>;
}

function FullWidthSelect() {
  const rowStyle = { display: 'flex', alignItems: 'end', gap: 'var(--cr-space-3)' };
  return <FormScenario title="Full-width select" description="In a flex row, a field is only as wide as its control. Set fullWidth to fill the remaining space."
    code={formCode('Button, Select', `const rowStyle = { display: 'flex', alignItems: 'end', gap: 'var(--cr-space-3)' };

<>
  <div style={rowStyle}>
    <Select label="Reviewer (default width)" name="reviewer" defaultValue="ana"><option value="ana">Ana</option><option value="sam">Sam</option></Select>
    <Button variant="secondary">Assign</Button>
  </div>
  <div style={rowStyle}>
    <Select label="Reviewer (fullWidth)" name="reviewer" defaultValue="ana" fullWidth><option value="ana">Ana</option><option value="sam">Sam</option></Select>
    <Button variant="secondary">Assign</Button>
  </div>
</>`)}>
    <div style={rowStyle}><Select label="Reviewer (default width)" name="reviewer" defaultValue="ana"><option value="ana">Ana</option><option value="sam">Sam</option></Select><Button variant="secondary">Assign</Button></div>
    <div style={rowStyle}><Select label="Reviewer (fullWidth)" name="reviewer" defaultValue="ana" fullWidth><option value="ana">Ana</option><option value="sam">Sam</option></Select><Button variant="secondary">Assign</Button></div>
  </FormScenario>;
}

export function SelectScenarios() {
  return <ExampleGallery className="form-scenarios">
    <SelectSizes />
    <PrioritySelection />
    <DestinationSelection />
    <ReviewerSelection />
    <FullWidthSelect />
    <FormScenario title="Disabled select" description="Display the selected option while preventing changes and form submission."
      code={formCode('Select', `<Select label="Deployment region" name="region" defaultValue="local" disabled
  hint="The workspace sets the deployment region.">
  <option value="local">Local workspace</option>
  <option value="remote">Remote workspace</option>
</Select>`)}>
      <Select label="Deployment region" name="region" defaultValue="local" disabled hint="The workspace sets the deployment region."><option value="local">Local workspace</option><option value="remote">Remote workspace</option></Select>
    </FormScenario>
  </ExampleGallery>;
}

function ControlledCheckbox() {
  const [checked, setChecked] = useState(true);
  return <FormScenario title="Controlled checkbox" description="Store the checked state in React and associate the hint with the control."
    code={formCode("Checkbox, Text", `export function WorktreeExample() {
  const [checked, setChecked] = useState(true);
  return <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
    <Checkbox label="Create a worktree" name="worktree" checked={checked} onChange={event => setChecked(event.target.checked)} hint="Use a separate Git worktree for this task." />
    <Text size="body" style={{ margin: 0 }}>{checked ? 'Worktree preference: enabled.' : 'Worktree preference: disabled.'}</Text>
  </div>;
}`, 'useState')}>
    <Checkbox label="Create a worktree" name="worktree" checked={checked} onChange={event => setChecked(event.target.checked)} hint="Use a separate Git worktree for this task." />
    <Text size="body" className="form-scenario-feedback">{checked ? 'Worktree preference: enabled.' : 'Worktree preference: disabled.'}</Text>
  </FormScenario>;
}

function HiddenLabelCheckbox() {
  const [done, setDone] = useState(false);
  return <FormScenario title="Checkbox without a visible label" description="hideLabel keeps the label as the accessible name but shows only the box, for a row where the text beside it already names it, such as a checklist editor."
    code={formCode("Checkbox, TextField", `export function ChecklistRow() {
  const [done, setDone] = useState(false);
  return <div style={{ display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", alignItems: "center", gap: 8 }}>
    <Checkbox label="Complete checklist item 1" hideLabel checked={done} onChange={event => setDone(event.target.checked)} />
    <TextField label="Checklist item 1" hideLabel defaultValue="Add a test for the event order" />
  </div>;
}`, 'useState')}>
    <div style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', alignItems: 'center', gap: 8 }}>
      <Checkbox label="Complete checklist item 1" hideLabel checked={done} onChange={event => setDone(event.target.checked)} />
      <TextField label="Checklist item 1" hideLabel defaultValue="Add a test for the event order" />
    </div>
  </FormScenario>;
}

function CheckboxForm() {
  const [saved, setSaved] = useState<string[] | null>(null);
  return <FormScenario title="Checkbox group in a native form" description="Place independent choices in a responsive grid. FormData includes checked values and omits unchecked values." wide span="full"
    code={formCode("Button, Checkbox, Fieldset, Grid, GridItem, Text", `export function ReviewPreferencesExample() {
  const [saved, setSaved] = useState<string[] | null>(null);
  return <form onReset={() => setSaved(null)} onSubmit={event => {
    event.preventDefault();
    setSaved(new FormData(event.currentTarget).getAll('reviewContext').map(String));
  }}>
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Fieldset legend="Review context">
        <Grid columns={{ base: 1, sm: 2 }} gap={4}>
          <GridItem span={1}>
            <Checkbox label="Attach the checklist" name="reviewContext" value="checklist" defaultChecked />
          </GridItem>
          <GridItem span={1}>
            <Checkbox label="Include the activity summary" name="reviewContext" value="activity" />
          </GridItem>
        </Grid>
      </Fieldset>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Button type="submit">Save review preferences</Button>
        <Button type="reset" variant="secondary">Reset review preferences</Button>
      </div>
      <Text size="body" role="status" style={{ margin: 0 }}>{saved === null ? 'No preferences saved yet.'
        : 'Saved: ' + (saved.join(', ') || 'none')}</Text>
    </div>
  </form>;
}`, 'useState')}>
    <ScenarioForm className="form-scenario-form" aria-label="Review context preferences example" onReset={() => setSaved(null)} onSubmit={event => { event.preventDefault(); setSaved(new FormData(event.currentTarget).getAll('reviewContext').map(String)); }}>
      <Fieldset legend="Review context"><Grid columns={{ base: 1, sm: 2 }} gap={4}><GridItem span={1}><Checkbox label="Attach the checklist" name="reviewContext" value="checklist" defaultChecked /></GridItem><GridItem span={1}><Checkbox label="Include the activity summary" name="reviewContext" value="activity" /></GridItem></Grid></Fieldset>
      <FormActions><Button type="submit">Save review preferences</Button><Button type="reset" variant="secondary">Reset review preferences</Button></FormActions>
      <Text size="body" className="form-scenario-feedback" role="status">{saved === null ? 'No preferences saved yet.' : 'Saved: ' + (saved.join(', ') || 'none')}</Text>
    </ScenarioForm>
  </FormScenario>;
}

function RadioForm() {
  const [saved, setSaved] = useState<string | null>(null);
  return <FormScenario title="Radio group in a native form" description="Give the radios of one choice the same name in a Fieldset. FormData holds the checked value. Each circle stays on its label's first line, however far the hint wraps." wide span="full"
    code={formCode("Button, Fieldset, Grid, GridItem, Radio, Text", `export function ReviewDepthExample() {
  const [saved, setSaved] = useState<string | null>(null);
  return <form onReset={() => setSaved(null)} onSubmit={event => {
    event.preventDefault();
    setSaved(String(new FormData(event.currentTarget).get('reviewDepth') ?? ''));
  }}>
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Fieldset legend="Review depth">
        <Grid columns={1} gap={3}>
          <GridItem>
            <Radio label="Quick pass" name="reviewDepth" value="quick" defaultChecked
              hint="Read the diff and the checks that ran." />
          </GridItem>
          <GridItem>
            <Radio label="Full review" name="reviewDepth" value="full"
              hint="Read the diff, run the checks again, and compare the behavior with the task's acceptance criteria before approving." />
          </GridItem>
        </Grid>
      </Fieldset>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Button type="submit">Save review depth</Button>
        <Button type="reset" variant="secondary">Reset review depth</Button>
      </div>
      <Text size="body" role="status" style={{ margin: 0 }}>{saved === null ? 'No depth saved yet.' : 'Saved: ' + saved}</Text>
    </div>
  </form>;
}`, 'useState')}>
    <ScenarioForm className="form-scenario-form" aria-label="Review depth example" onReset={() => setSaved(null)} onSubmit={event => { event.preventDefault(); setSaved(String(new FormData(event.currentTarget).get('reviewDepth') ?? '')); }}>
      <Fieldset legend="Review depth"><Grid columns={1} gap={3}><GridItem><Radio label="Quick pass" name="reviewDepth" value="quick" defaultChecked hint="Read the diff and the checks that ran." /></GridItem><GridItem><Radio label="Full review" name="reviewDepth" value="full" hint="Read the diff, run the checks again, and compare the behavior with the task's acceptance criteria before approving." /></GridItem></Grid></Fieldset>
      <FormActions><Button type="submit">Save review depth</Button><Button type="reset" variant="secondary">Reset review depth</Button></FormActions>
      <Text size="body" className="form-scenario-feedback" role="status">{saved === null ? 'No depth saved yet.' : 'Saved: ' + saved}</Text>
    </ScenarioForm>
  </FormScenario>;
}

function ControlledRadio() {
  const [target, setTarget] = useState('new');
  return <FormScenario title="Controlled radios" description="Store the chosen value in React; each radio is checked when its value matches."
    code={formCode("Grid, GridItem, Radio, Text", `export function TargetExample() {
  const [target, setTarget] = useState('new');
  return <Grid columns={1} gap={3}>
    {[['new', 'Create a new card'], ['current', 'Add to the current card']].map(([value, label]) =>
      <GridItem key={value}>
        <Radio label={label} name="target" value={value} checked={target === value}
          onChange={() => setTarget(value)} />
      </GridItem>)}
    <Text size="body" style={{ margin: 0 }}>Chosen: {target}</Text>
  </Grid>;
}`, 'useState')}>
    <Grid columns={1} gap={3}>{[['new', 'Create a new card'], ['current', 'Add to the current card']].map(([value, label]) => <GridItem key={value}><Radio label={label} name="target" value={value} checked={target === value} onChange={() => setTarget(value)} /></GridItem>)}<Text size="body" className="form-scenario-feedback">Chosen: {target}</Text></Grid>
  </FormScenario>;
}

export function RadioScenarios() {
  return <ExampleGallery className="form-scenarios" maxColumns={3}>
    <ControlledRadio />
    <FormScenario title="Disabled radio" description="A disabled radio keeps its label and hint but cannot be chosen."
      code={formCode('Grid, GridItem, Radio', `<Grid columns={1} gap={3}>
  <GridItem><Radio label="Local workspace" name="host" value="local" defaultChecked /></GridItem>
  <GridItem><Radio label="Remote workspace" name="host" value="remote" disabled hint="No remote host is set up." /></GridItem>
</Grid>`)}>
      <Grid columns={1} gap={3}><GridItem><Radio label="Local workspace" name="host" value="local" defaultChecked /></GridItem><GridItem><Radio label="Remote workspace" name="host" value="remote" disabled hint="No remote host is set up." /></GridItem></Grid>
    </FormScenario>
    <RadioForm />
  </ExampleGallery>;
}

export function CheckboxScenarios() {
  return <ExampleGallery className="form-scenarios" maxColumns={3}>
    <ControlledCheckbox />
    <HiddenLabelCheckbox />
    <FormScenario title="Initially checked checkbox" description="Set the initial native state with defaultChecked."
      code={formCode('Checkbox', `<Checkbox label="Keep the review notes" name="keepNotes" defaultChecked
  hint="Keep the review notes in the task." />`)}>
      <Checkbox label="Keep the review notes" name="keepNotes" defaultChecked hint="Keep the review notes in the task." />
    </FormScenario>
    <FormScenario title="Disabled checkbox states" description="Render checked and unchecked disabled controls."
      code={formCode("Checkbox, Grid, GridItem", `<Grid columns={{ base: 1, sm: 2 }} gap={4}>
  <GridItem span={1}>
    <Checkbox label="Managed review requirement" defaultChecked disabled hint="Required by the workspace." />
  </GridItem>
  <GridItem span={1}>
    <Checkbox label="Unavailable optional review" disabled hint="This option is not offered in the current workspace." />
  </GridItem>
</Grid>;`)}>
      <Grid columns={{ base: 1, sm: 2 }} gap={4}><GridItem span={1}><Checkbox label="Managed review requirement" defaultChecked disabled hint="Required by the workspace." /></GridItem><GridItem span={1}><Checkbox label="Unavailable optional review" disabled hint="This option is not offered in the current workspace." /></GridItem></Grid>
    </FormScenario>
    <CheckboxForm />
  </ExampleGallery>;
}

function ControlledSwitch() {
  const [enabled, setEnabled] = useState(true);
  return <FormScenario title="Controlled switch" description="Keep the checked state in React and display the current value."
    code={formCode("Switch, Text", `export function LiveUpdatesExample() {
  const [enabled, setEnabled] = useState(true);
  return <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
    <Switch label="Live updates" name="liveUpdates" checked={enabled} onChange={event => setEnabled(event.target.checked)} hint="This example stores the setting in local state." />
    <Text size="body" style={{ margin: 0 }}>Live updates are {enabled ? 'on' : 'off'}.</Text>
  </div>;
}`, 'useState')}>
    <Switch label="Live updates" name="liveUpdates" checked={enabled} onChange={event => setEnabled(event.target.checked)} hint="This example stores the setting in local state." />
    <Text size="body" className="form-scenario-feedback">Live updates are {enabled ? 'on' : 'off'}.</Text>
  </FormScenario>;
}

function SwitchForm() {
  const [saved, setSaved] = useState<string | null>(null);
  return <FormScenario title="Switch in a native form" description="Submit and reset the underlying native checkbox with the form."
    code={formCode("Button, Switch, Text", `export function SoundPreferenceExample() {
  const [saved, setSaved] = useState<string | null>(null);
  return <form onReset={() => setSaved(null)} onSubmit={event => {
    event.preventDefault();
    setSaved(new FormData(event.currentTarget).has('soundCues') ? 'on' : 'off');
  }}>
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Switch label="Sound cues" name="soundCues" value="enabled" defaultChecked hint="Submit to display the current preference." />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Button type="submit">Save sound preference</Button>
        <Button type="reset" variant="secondary">Reset sound preference</Button>
      </div>
      <Text size="body" role="status" style={{ margin: 0 }}>{saved === null ? 'No preference saved yet.'
        : 'Saved sound cues: ' + saved}</Text>
    </div>
  </form>;
}`, 'useState')}>
    <ScenarioForm className="form-scenario-form" aria-label="Sound preference example" onReset={() => setSaved(null)} onSubmit={event => { event.preventDefault(); setSaved(new FormData(event.currentTarget).has('soundCues') ? 'on' : 'off'); }}>
      <Switch label="Sound cues" name="soundCues" value="enabled" defaultChecked hint="Submit to display the current preference." />
      <FormActions><Button type="submit">Save sound preference</Button><Button type="reset" variant="secondary">Reset sound preference</Button></FormActions>
      <Text size="body" className="form-scenario-feedback" role="status">{saved === null ? 'No preference saved yet.' : 'Saved sound cues: ' + saved}</Text>
    </ScenarioForm>
  </FormScenario>;
}

export function SwitchScenarios() {
  return <ExampleGallery className="form-scenarios">
    <ControlledSwitch />
    <FormScenario title="Initially enabled switch" description="Set the initial native state with defaultChecked."
      code={formCode('Switch', `<Switch label="Keep the agent monitor open" name="keepMonitor" defaultChecked
  hint="This choice only changes the current example." />`)}>
      <Switch label="Keep the agent monitor open" name="keepMonitor" defaultChecked hint="This choice only changes the current example." />
    </FormScenario>
    <FormScenario title="Disabled switch" description="Display the checked state while preventing changes."
      code={formCode('Switch', `<Switch label="Workspace-managed connection" defaultChecked disabled
  hint="The workspace manages this connection." />`)}>
      <Switch label="Workspace-managed connection" defaultChecked disabled hint="The workspace manages this connection." />
    </FormScenario>
    <SwitchForm />
  </ExampleGallery>;
}
