# RCX Design System (RDS)

UI framework to be used across RCX applications. Built with Tailwind CSS and Material components.

## Installation

```bash
npm install @lm-org/rds
```
### NPM Package
[https://www.npmjs.com/package/@lm-org/rds](https://www.npmjs.com/package/@lm-org/rds)

### Usage
#### Import the styles in your application's entry file (main.tsx or App.tsx):

```tsx
import '@lm-org/rds/dist/rds.css';
```

#### Use components in your application:

```tsx
import { Button } from '@lm-org/rds';

function MyComponent() {
  return (
    <Button color="primary" variant="outlined" size="lg">
      Primary Button
    </Button>
  );
}
```