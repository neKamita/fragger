import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { MatchViewer } from "./pages/MatchViewer";
import { MatchHistory } from "./pages/MatchHistory";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/matches" replace />} />
        <Route path="/matches" element={<MatchHistory />} />
        <Route path="/match/:matchId" element={<MatchViewer />} />
      </Routes>
    </Router>
  );
}

export default App;
