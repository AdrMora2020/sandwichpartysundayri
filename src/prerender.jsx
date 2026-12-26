import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'
import Legal from './legal/Legal.jsx'

// Only the build uses this. page is what the HTML file says in data-page, or nothing on the home page.
export const render = (page) => renderToString(<StrictMode>{page ? <Legal page={page} /> : <App />}</StrictMode>)
