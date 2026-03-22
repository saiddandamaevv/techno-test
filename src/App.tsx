import { Routes, Route } from 'react-router-dom'

import MainPage from './pages/MainPage/MainPage'
import FilmPage from './pages/FilmPage/FilmPage'

function App() {

  return (
    <>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/film/:id" element={<FilmPage />} />
        <Route path="/favorites" element={<MainPage />} />
        <Route path="*" element={<div>Страница не найдена</div>} />
      </Routes>
    </>
  )
}

export default App