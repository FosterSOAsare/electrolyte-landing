import { Navigate, Route, Routes } from 'react-router'
import { HomePage } from './features/home/ui/HomePage'
import { StyleGuidePage } from './features/style-guide/ui/StyleGuidePage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/style-guide" element={<StyleGuidePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
