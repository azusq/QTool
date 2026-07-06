// ============================================================
// App · 路由装配
// 首页 / 战前简报 / 战斗 / 历史档案 / 卷尾反思
// ============================================================
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Briefing from "@/pages/Briefing";
import Battle from "@/pages/Battle";
import Archive from "@/pages/Archive";
import Ending from "@/pages/Ending";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/briefing/:campaignId" element={<Briefing />} />
        <Route path="/battle/:campaignId" element={<Battle />} />
        <Route path="/archive" element={<Archive />} />
        <Route path="/ending" element={<Ending />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </Router>
  );
}
