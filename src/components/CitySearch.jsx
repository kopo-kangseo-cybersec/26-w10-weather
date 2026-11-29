import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { searchCities } from '../api/weather'

function CitySearch({ onSelect }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (query.trim().length < 2) {
      return undefined
    }

    const controller = new AbortController()
    const timer = setTimeout(() => {
      searchCities(query, controller.signal)
        .then((cities) => {
          setResults(cities)
          setError('')
        })
        .catch((requestError) => {
          if (requestError.name !== 'AbortError') {
            setResults([])
            setError(requestError.message || '도시 검색에 실패했습니다.')
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setSearching(false)
        })
    }, 400)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  function handleChange(event) {
    const nextQuery = event.target.value
    setQuery(nextQuery)
    setError('')
    if (nextQuery.trim().length >= 2) setSearching(true)
    else {
      setSearching(false)
      setResults([])
    }
  }

  function selectCity(result) {
    const locality = [result.name, result.admin1]
      .filter((value, index, values) => value && values.indexOf(value) === index)
      .join(', ')
    onSelect({
      name: `${locality}${result.country ? ` · ${result.country}` : ''}`,
      lat: result.latitude,
      lon: result.longitude,
    })
    setQuery('')
    setResults([])
    setSearching(false)
  }

  return (
    <div className="city-search">
      <Search size={17} aria-hidden="true" />
      <input
        type="search"
        value={query}
        onChange={handleChange}
        placeholder="도시 검색 (예: Seoul)"
        aria-label="도시 검색"
        aria-expanded={results.length > 0}
      />
      {searching && <span className="search-hint">검색 중...</span>}
      {error && <span className="search-hint search-error" role="alert">{error}</span>}
      {results.length > 0 && (
        <ul className="search-results">
          {results.map((result) => (
            <li key={`${result.id}-${result.latitude}-${result.longitude}`}>
              <button type="button" onClick={() => selectCity(result)}>
                <strong>{result.name}</strong>
                <span>{[result.admin1, result.country].filter(Boolean).join(', ')}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default CitySearch
