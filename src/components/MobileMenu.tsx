import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";

type NavLink = { to: "/" | "/about"; label: string };

/**
 * Menú desplegable de mobile. Es un button con aria-expanded y aria-controls
 * (WCAG 4.1.2): el lector de pantalla anuncia si está abierto o cerrado.
 * Se cierra con Escape (devolviendo el foco al botón), al pulsar fuera y al navegar.
 */
export default function MobileMenu({ links }: { links: readonly NavLink[] }) {
	const [open, setOpen] = useState(false);
	const menuId = useId();
	const containerRef = useRef<HTMLDivElement>(null);
	const buttonRef = useRef<HTMLButtonElement>(null);
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});

	// Cierra el menú cuando cambia la ruta
	// biome-ignore lint/correctness/useExhaustiveDependencies: se ejecuta solo al cambiar pathname
	useEffect(() => {
		setOpen(false);
	}, [pathname]);

	useEffect(() => {
		if (!open) return;

		function onKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") {
				setOpen(false);
				buttonRef.current?.focus();
			}
		}
		function onPointerDown(event: PointerEvent) {
			if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
		}

		document.addEventListener("keydown", onKeyDown);
		document.addEventListener("pointerdown", onPointerDown);
		return () => {
			document.removeEventListener("keydown", onKeyDown);
			document.removeEventListener("pointerdown", onPointerDown);
		};
	}, [open]);

	return (
		<div ref={containerRef} className="relative">
			<button
				ref={buttonRef}
				type="button"
				aria-expanded={open}
				aria-controls={menuId}
				onClick={() => setOpen((current) => !current)}
				className="btn h-chip min-h-chip rounded-pill border border-border bg-surface px-md text-button text-text-primary shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
			>
				Menú
			</button>
			<ul
				id={menuId}
				hidden={!open}
				className="menu absolute right-0 z-50 mt-sm w-48 gap-xs rounded-md border border-border bg-surface p-sm shadow-card"
			>
				{links.map((link) => (
					<li key={link.to}>
						<Link
							to={link.to}
							activeOptions={{ exact: true, includeSearch: false }}
							onClick={() => setOpen(false)}
							className="rounded-sm py-sm text-button text-text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus data-[status=active]:bg-surface-subtle data-[status=active]:text-primary"
						>
							{link.label}
						</Link>
					</li>
				))}
			</ul>
		</div>
	);
}
