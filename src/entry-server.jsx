import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server.js'
import App from './App.jsx'
export function render(path) {
  return renderToStaticMarkup(<StaticRouter location={path}><App /></StaticRouter>)
}
