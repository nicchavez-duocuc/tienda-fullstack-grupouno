// hooks/useUsuarioActivo.jsx
// Los datos que muestra el header: el apodo y la foto del usuario.
// Feedback 2.4: si hay token guardado, se valida contra /api/v1/auth/me;
// si el token expir? o es inv?lido, se limpia la sesi?n local.

import { useEffect, useState } from "react";
import { obtenerUsuarioActivo } from "../services/usuarios.jsx";
import { BASE_URL, borrarToken } from "../services/api.jsx";

const AVATAR_POR_DEFECTO = "https://ui-avatars.com/api/?name=Gamer&background=1E90FF&color=fff";

function datosHeader(usuario) {
    if (!usuario) return { apodo: "Gamer", avatar: AVATAR_POR_DEFECTO };
    const apodo = usuario.apodo || usuario.nombre || "Gamer";
    const avatar =
        usuario.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(apodo)}&background=1E90FF&color=fff`;
    return { apodo, avatar };
}

export function useUsuarioActivo() {
    const [datos, setDatos] = useState(() => datosHeader(obtenerUsuarioActivo()));

    useEffect(() => {
        const token = localStorage.getItem("jwtActivo");
        if (!token) return;

        let cancelado = false;
        (async () => {
            try {
                const resp = await fetch(BASE_URL + "/auth/me", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (!resp.ok) {
                    if (resp.status === 401) {
                        borrarToken();
                        localStorage.removeItem("usuarioActivo");
                        if (!cancelado) setDatos(datosHeader(null));
                    }
                    return;
                }
                const usuario = await resp.json();
                localStorage.setItem("usuarioActivo", JSON.stringify(usuario));
                if (!cancelado) setDatos(datosHeader(usuario));
            } catch {
                // Sin conexi?n: mantener sesi?n local para no romper la navegaci?n offline.
            }
        })();

        return () => { cancelado = true; };
    }, []);

    return datos;
}
