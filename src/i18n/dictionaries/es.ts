export const es = {
  meta: {
    title: "EvanLilith Press On Nails | Uñas press on con arte floral",
    description:
      "Uñas press on con flores pintadas y modeladas en relieve, paisajes en miniatura y mariposas.",
    shareImageAlt:
      "Logo de EvanLilith Press On Nails junto a quince uñas press on decoradas",
  },
  common: {
    skipToContent: "Saltar al contenido",
    homeLink: "EvanLilith, ir al inicio",
  },
  nav: {
    label: "Principal",
    pages: { home: "Inicio", catalog: "Productos" },
    submenus: {
      home: "Secciones de inicio",
      catalog: "Colecciones de productos",
    },
    sections: {
      products: "Destacados",
      collections: "Colecciones",
      gallery: "Galería",
      about: "Nosotros",
      contact: "Contacto",
    },
    action: "Consultar",
    allProducts: "Todos los diseños",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    menuTitle: "Menú",
  },
  localeSwitcher: {
    label: "Idioma",
    short: { es: "ES", en: "EN" },
    names: { es: "Español", en: "English" },
  },
  hero: {
    title: "Arte floral en la punta de tus dedos",
    text: "Uñas press on con flores pintadas y modeladas en relieve.",
    primaryAction: "Ver diseños",
    secondaryAction: "Consultar",
  },
  products: {
    title: "Diseños destacados",
    description: "Flores, paisajes y mariposas en cada uña.",
    inquire: "Consultar diseño",
    inquireLabel: "Consultar diseño: {name}",
    openDetail: "Ver detalle: {name}",
    closeDetail: "Cerrar detalle",
    collectionLabel: "Colección",
    inquiryMessage: "Hola, me interesa el diseño “{name}”.",
    viewAll: "Ver todos los diseños",
  },
  catalog: {
    metaTitle: "Todos los diseños | EvanLilith Press On Nails",
    metaDescription:
      "Todas las uñas press on de EvanLilith: busca por nombre o elige una colección.",
    title: "Todos los diseños",
    description: "Busca por nombre o elige una colección.",
    search: "Buscar por nombre",
    collectionsLabel: "Colecciones",
    allCollections: "Todas",
    loading: "Cargando diseños",
    empty: "Todavía no hay diseños publicados.",
    notFound: "Ningún diseño coincide con «{text}».",
    failed: "No pudimos cargar los diseños.",
    retry: "Reintentar",
    back: "Volver a todos los diseños",
    gone: "Este diseño ya no está disponible",
    goneText: "Puede que se haya retirado. Mira los demás.",
  },
  collections: {
    title: "Colecciones",
    description: "Elige el estilo que más va contigo.",
  },
  gallery: {
    title: "Galería",
    description: "Mira los detalles de cerca.",
    openImage: "Ampliar foto: {alt}",
    lightboxTitle: "Foto ampliada",
    close: "Cerrar",
    previous: "Foto anterior",
    next: "Foto siguiente",
    counter: "Foto {current} de {total}",
  },
  about: {
    title: "Nosotros",
    text: "En EvanLilith, cada uña es un pequeño lienzo: flores en relieve, pétalos pintados y paisajes en miniatura.",
  },
  contact: {
    title: "Contacto",
    description: "¿Te gustó algún diseño? Escríbenos.",
    noChannels: "Pronto publicaremos nuestros medios de contacto.",
    opensInNewTab: "se abre en una pestaña nueva",
    channels: {
      whatsapp: "WhatsApp",
      email: "Correo electrónico",
      instagram: "Instagram",
      facebook: "Facebook",
      tiktok: "TikTok",
    },
  },
  footer: {
    navigationLabel: "Pie de página",
    contactTitle: "Contacto",
    rights: "© {year} {brand}. Todos los derechos reservados.",
  },
  carousel: {
    roleDescription: "carrusel",
    slideRoleDescription: "diapositiva",
    slideLabel: "{current} de {total}",
    previous: "Anterior",
    next: "Siguiente",
    productsLabel: "Diseños destacados",
  },
  notFound: {
    title: "No encontramos esta página",
    description: "Es posible que el enlace haya cambiado o no exista.",
    backHome: "Volver al inicio",
  },
};

export type Dictionary = typeof es;
