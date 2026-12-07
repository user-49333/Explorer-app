import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { type CountrySummary, countryId } from "#/lib/countries";

/* ---------------------------------------------------------------------------
 * Context API: datos de países compartidos entre vistas.
 * - El listado guarda aquí cada país que recibe de la API (cache por código).
 * - La ficha reutiliza ese resumen para mostrar nombre, bandera y región al
 *   instante mientras llega el detalle, sin pedirlo otra vez.
 * - La ficha registra el país como visitado y el inicio muestra los recientes.
 * ------------------------------------------------------------------------- */

const MAX_RECENT = 6;
const RECENT_STORAGE_KEY = "recent-countries";

type CountriesContextValue = {
	/** Guarda en la cache los países que trajo el listado */
	rememberCountries: (countries: CountrySummary[]) => void;
	/** Busca en la cache el resumen de un país por código alpha-3 o uuid */
	getCachedCountry: (code: string) => CountrySummary | undefined;
	/** Últimos países abiertos, del más reciente al más antiguo */
	recentCountries: CountrySummary[];
	/** Registra un país como visitado */
	addRecentCountry: (country: CountrySummary) => void;
};

const CountriesContext = createContext<CountriesContextValue | null>(null);

function normalize(code: string) {
	return code.toUpperCase();
}

export function CountriesProvider({ children }: { children: ReactNode }) {
	// La cache vive en un ref: guardar países no necesita volver a renderizar
	const cache = useRef(new Map<string, CountrySummary>());
	const [recentCountries, setRecentCountries] = useState<CountrySummary[]>([]);

	// Recupera los recientes de la sesión (solo en el navegador, tras hidratar)
	useEffect(() => {
		try {
			const saved = sessionStorage.getItem(RECENT_STORAGE_KEY);
			if (saved) setRecentCountries(JSON.parse(saved) as CountrySummary[]);
		} catch {
			// Sin acceso a sessionStorage: se empieza con la lista vacía
		}
	}, []);

	const rememberCountries = useCallback((countries: CountrySummary[]) => {
		for (const country of countries) {
			cache.current.set(normalize(countryId(country)), country);
		}
	}, []);

	const getCachedCountry = useCallback(
		(code: string) => cache.current.get(normalize(code)),
		[],
	);

	const addRecentCountry = useCallback((country: CountrySummary) => {
		cache.current.set(normalize(countryId(country)), country);
		setRecentCountries((current) => {
			const next = [
				country,
				...current.filter((item) => item.uuid !== country.uuid),
			].slice(0, MAX_RECENT);
			try {
				sessionStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
			} catch {
				// Si no se puede guardar, los recientes duran hasta recargar
			}
			return next;
		});
	}, []);

	const value = useMemo(
		() => ({
			rememberCountries,
			getCachedCountry,
			recentCountries,
			addRecentCountry,
		}),
		[rememberCountries, getCachedCountry, recentCountries, addRecentCountry],
	);

	return (
		<CountriesContext.Provider value={value}>
			{children}
		</CountriesContext.Provider>
	);
}

export function useCountries() {
	const context = useContext(CountriesContext);
	if (!context) {
		throw new Error("useCountries debe usarse dentro de <CountriesProvider>");
	}
	return context;
}
