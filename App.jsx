/**
 * App root — keeps it dead simple.
 * No router needed: the app uses internal step/view state machines.
 * This avoids URL-based routing complexity for a single-page kiosk-style app.
 */
import OpeningScreen from './components/user/OpeningScreen';

export default function App() {
  return <OpeningScreen />;
}
