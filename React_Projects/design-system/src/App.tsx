import './styles/index.css';

import { Button } from "./components/common/Button";
import { ThemeProvider } from './theme/ThemProvider';
import { Demo } from './Demo';

const App = () => {

  return (
    <ThemeProvider>
      <h1 className="p-5 border bg-primary text-on-primary">RCX Design System</h1>
      <Demo />
      <div className="grid max-w-screen-sm grid-cols-1 gap-2 p-5 border">
        {/* <div className=""> */}
        <h2>Text</h2>
        <h1 className="bg-primary text-on-primary">Primary</h1>
        <h1 className="bg-secondary text-on-secondary">Secondary</h1>
        <h1 className="bg-success text-on-success">Success</h1>
        <h1 className="bg-error text-on-error">Error</h1>
        <h2>Buttons</h2>
        <Button variant="filled" color="primary">Filled Primary</Button>
        <Button variant="tonal">Tonal</Button>
        <Button variant="outlined" color="error">Error Outlined</Button>
        {/* </div> */}
      </div>
    </ThemeProvider>
  )
}

export default App;