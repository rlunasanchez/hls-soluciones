import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import AvisosProvider from './components/comunes/AvisosProvider.jsx'
import './styles/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <AvisosProvider>
    <App />
  </AvisosProvider>
)
