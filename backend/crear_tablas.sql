-- Esquema MySQL de soporte_tecnico_db
-- Estado: identidad de equipos desacoplada (datos de servicio viven en ordenes_trabajo)

CREATE TABLE IF NOT EXISTS clientes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) UNIQUE,
  tipo VARCHAR(10) NOT NULL DEFAULT 'EMPRESA',  -- EMPRESA | PERSONA
  razon_social VARCHAR(255) NOT NULL,
  giro VARCHAR(100),
  rut VARCHAR(20),
  direccion VARCHAR(255),
  ciudad VARCHAR(100),
  comuna VARCHAR(100),
  telefono VARCHAR(20),
  email VARCHAR(100),
  activo TINYINT(1) DEFAULT 1,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS equipos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) UNIQUE,
  equipo VARCHAR(100) NOT NULL,
  modelo VARCHAR(100) NOT NULL,
  marca VARCHAR(100) NOT NULL,
  serie VARCHAR(100),
  activo TINYINT(1) DEFAULT 1,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Mantenedor de Contactos: catálogo global, independiente de Cliente (mismo
-- criterio que Equipos, sin FK). Se llama desde la OT/Cotización buscando y
-- copiando los campos al momento, no por referencia viva.
CREATE TABLE IF NOT EXISTS contactos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) UNIQUE,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100),
  fono VARCHAR(20),
  cargo VARCHAR(100),
  activo TINYINT(1) DEFAULT 1,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Mantenedor de Direcciones: catálogo global, independiente de Cliente,
-- mismo criterio que Contactos.
CREATE TABLE IF NOT EXISTS direcciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) UNIQUE,
  direccion VARCHAR(255) NOT NULL,
  ciudad VARCHAR(100),
  comuna VARCHAR(100),
  activo TINYINT(1) DEFAULT 1,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Vínculos Cliente <-> Contactos / Direcciones (muchos a muchos). Los contactos y las
-- direcciones siguen siendo catálogos globales: un mismo contacto o dirección puede estar
-- en varios clientes. Quitarlo de un cliente solo borra el vínculo, no lo elimina del mantenedor.
--   orden: posición en la lista del cliente.
--   a_ot : 1 = marcado "En la OT" (uno por cliente y por tabla). Es de un solo uso: al enviarlo a
--          la OT se desmarca (POST /api/clientes/:id/limpiar-a-ot). Sin marca no viaja nada.
CREATE TABLE IF NOT EXISTS cliente_contactos (
  cliente_id INT NOT NULL,
  contacto_id INT NOT NULL,
  orden INT NOT NULL DEFAULT 0,
  a_ot TINYINT(1) NOT NULL DEFAULT 0,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (cliente_id, contacto_id),
  INDEX idx_cc_contacto (contacto_id),
  FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE,
  FOREIGN KEY (contacto_id) REFERENCES contactos(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS cliente_direcciones (
  cliente_id INT NOT NULL,
  direccion_id INT NOT NULL,
  orden INT NOT NULL DEFAULT 0,
  a_ot TINYINT(1) NOT NULL DEFAULT 0,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (cliente_id, direccion_id),
  INDEX idx_cd_direccion (direccion_id),
  FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE,
  FOREIGN KEY (direccion_id) REFERENCES direcciones(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS ordenes_trabajo (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero_orden VARCHAR(50) NOT NULL UNIQUE,
  fecha DATE NOT NULL,
  es_garantia TINYINT(1) DEFAULT 0,

  -- Fechas con checkbox
  fecha_ingreso DATE,
  fecha_ingreso_check TINYINT(1) DEFAULT 0,
  fecha_termino DATE,
  fecha_termino_check TINYINT(1) DEFAULT 0,
  fecha_entrega DATE,
  fecha_entrega_check TINYINT(1) DEFAULT 0,
  fecha_compra DATE,
  fecha_compra_check TINYINT(1) DEFAULT 0,

  -- Datos del Cliente (snapshot)
  cliente VARCHAR(200) NOT NULL,
  direccion VARCHAR(300),
  ciudad VARCHAR(100),
  comuna VARCHAR(100),
  rut VARCHAR(20),
  contacto VARCHAR(200),
  fono_contacto VARCHAR(50),
  email_contacto VARCHAR(100),
  cargo_contacto VARCHAR(100),
  contactos_extra TEXT,
  direcciones_extra TEXT,
  fono_principal VARCHAR(50),
  email VARCHAR(100),
  tecnico_asignado VARCHAR(200) NOT NULL,
  actividad TEXT,

  -- Datos del Equipo (snapshot)
  equipo VARCHAR(100) NOT NULL,
  modelo VARCHAR(100) NOT NULL,
  marca VARCHAR(100) NOT NULL,
  serie VARCHAR(100),
  contador_pag_out VARCHAR(50),
  nivel_tinta VARCHAR(100),

  -- Insumos (hasta 12)
  insumo1 VARCHAR(100),
  insumo2 VARCHAR(100),
  insumo3 VARCHAR(100),
  insumo4 VARCHAR(100),
  insumo5 VARCHAR(100),
  insumo6 VARCHAR(100),
  insumo7 VARCHAR(100),
  insumo8 VARCHAR(100),
  insumo9 VARCHAR(100),
  insumo10 VARCHAR(100),
  insumo11 VARCHAR(100),
  insumo12 VARCHAR(100),

  averia TEXT,
  observaciones TEXT,
  info_interna TEXT,
  guia VARCHAR(30),                                     -- N° de guía de despacho (se escribe en la OT y viaja a los documentos)
  factura VARCHAR(30),                                  -- N° de factura (idem)
  adjunto LONGTEXT,

  -- Relaciones
  cliente_id INT,
  cliente_tipo VARCHAR(10) DEFAULT 'EMPRESA',  -- copia del tipo del cliente al guardar la OT
  -- Vínculos con el mantenedor (se enlazan al guardar la OT por Equipo+Marca+Modelo, nombre y texto de la dirección):
  -- al editar el registro del mantenedor se actualizan los textos de todas las OT vinculadas
  equipo_id INT,
  contacto_id INT,
  direccion_id INT,

  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_numero_orden (numero_orden),
  INDEX idx_cliente (cliente),
  INDEX idx_fecha (fecha),
  INDEX idx_tecnico (tecnico_asignado),
  INDEX idx_ot_equipo (equipo_id),
  INDEX idx_ot_contacto (contacto_id),
  INDEX idx_ot_direccion (direccion_id),
  INDEX idx_ot_cliente_id (cliente_id),
  INDEX idx_ot_fecha_ingreso (fecha_ingreso),   -- calendario del inicio (consulta por rango de fechas)
  INDEX idx_ot_fecha_termino (fecha_termino),
  INDEX idx_ot_fecha_entrega (fecha_entrega)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(50) NOT NULL UNIQUE,
  nombre VARCHAR(150),
  password VARCHAR(255) NOT NULL,
  rol ENUM('admin','tecnico') DEFAULT 'tecnico',
  email VARCHAR(100),
  activo TINYINT(1) DEFAULT 1,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- TABLA DE COTIZACIONES
-- ============================================
-- Puede o no estar asociada a una Orden de Trabajo (orden_id nulo = cotización independiente).
-- Guarda una copia (snapshot) del cliente, contacto y dirección con las MISMAS columnas que la OT
-- (cliente, rut, fono_principal, email, contacto, direccion, cliente_tipo y los vínculos cliente_id,
-- contacto_id, direccion_id). El detalle va en cotizacion_items y los montos en columnas: nada en JSON.
CREATE TABLE IF NOT EXISTS cotizaciones (
  id INT AUTO_INCREMENT PRIMARY KEY,
  folio INT NOT NULL UNIQUE,
  fecha_emision DATE NOT NULL,
  fecha_valido_hasta DATE,
  condicion VARCHAR(100),
  glosa TEXT,

  cliente VARCHAR(200) NOT NULL,
  rut VARCHAR(20),
  fono_principal VARCHAR(50),
  email VARCHAR(100),
  cliente_tipo VARCHAR(10) DEFAULT 'EMPRESA',  -- copia del tipo del cliente al guardar la cotización
  cliente_id INT,

  contacto VARCHAR(200),
  fono_contacto VARCHAR(50),
  email_contacto VARCHAR(100),
  cargo_contacto VARCHAR(100),
  contacto_id INT,

  direccion VARCHAR(300),
  ciudad VARCHAR(100),
  comuna VARCHAR(100),
  direccion_id INT,

  ejecutivo VARCHAR(100),
  ejecutivo_fono VARCHAR(20),
  ejecutivo_email VARCHAR(100),

  neto INT NOT NULL DEFAULT 0,
  iva_porcentaje DECIMAL(5,2) NOT NULL DEFAULT 19,
  iva INT NOT NULL DEFAULT 0,
  total INT NOT NULL DEFAULT 0,

  orden_id INT,
  orden_numero VARCHAR(50),
  guia VARCHAR(30),                                     -- N° de guía de despacho (se escribe en la OT y viaja a los documentos)
  factura VARCHAR(30),                                  -- N° de factura (idem)

  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_folio (folio),
  INDEX idx_cliente_id (cliente_id),
  INDEX idx_orden_id (orden_id),
  INDEX idx_cot_contacto (contacto_id),
  INDEX idx_cot_direccion (direccion_id),
  INDEX idx_cot_valido_hasta (fecha_valido_hasta),
  FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE SET NULL,
  FOREIGN KEY (orden_id) REFERENCES ordenes_trabajo(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Una fila por ítem de la cotización; `total` = cantidad × neto con el descuento (porcentaje), en pesos.
CREATE TABLE IF NOT EXISTS cotizacion_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cotizacion_id INT NOT NULL,
  orden INT NOT NULL DEFAULT 0,
  sku VARCHAR(100),
  detalle TEXT,
  descripcion TEXT,
  cantidad DECIMAL(12,2) NOT NULL DEFAULT 1,
  neto INT NOT NULL DEFAULT 0,
  descuento DECIMAL(5,2) NOT NULL DEFAULT 0,
  total INT NOT NULL DEFAULT 0,
  INDEX idx_cot_items_cotizacion (cotizacion_id),
  FOREIGN KEY (cotizacion_id) REFERENCES cotizaciones(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- ÓRDENES DE COMPRA (v2.236)
-- ============================================
-- La OC se hace siempre a una EMPRESA (el proveedor, un cliente de tipo EMPRESA): usa las mismas columnas de
-- cliente, contacto y dirección que la cotización (en la OC, «cliente» = proveedor) y los mismos vínculos con los
-- mantenedores (cliente_id, contacto_id, direccion_id). Los datos de quien compra (HLS) son siempre los mismos y no se
-- guardan. El detalle va en ordenes_compra_items y los montos en columnas (los calcula el servidor): nada en JSON.
-- El folio parte en 1073 (siguiente a la última OC del sistema antiguo).
CREATE TABLE IF NOT EXISTS ordenes_compra (
  id INT AUTO_INCREMENT PRIMARY KEY,
  folio INT NOT NULL UNIQUE,
  fecha_emision DATE NOT NULL,
  fecha_valido_hasta DATE,
  condicion VARCHAR(100),
  estado VARCHAR(10) NOT NULL DEFAULT 'PENDIENTE',      -- PENDIENTE, APROBADA, RECIBIDA o ANULADA
  centro_costo VARCHAR(100) DEFAULT 'NO ASIGNADO',
  tipo_compra VARCHAR(10) NOT NULL DEFAULT 'AFECTA',    -- AFECTA (IVA 19%) o EXENTA (sin IVA)
  moneda VARCHAR(10) NOT NULL DEFAULT 'CLP',
  glosa TEXT,                                           -- Comentario / Solicitud

  cliente VARCHAR(200) NOT NULL,                        -- el proveedor
  rut VARCHAR(20),
  fono_principal VARCHAR(50),
  email VARCHAR(100),
  cliente_tipo VARCHAR(10) DEFAULT 'EMPRESA',
  cliente_id INT,

  contacto VARCHAR(200),
  fono_contacto VARCHAR(50),
  email_contacto VARCHAR(100),
  cargo_contacto VARCHAR(100),
  contacto_id INT,

  direccion VARCHAR(300),
  ciudad VARCHAR(100),
  comuna VARCHAR(100),
  direccion_id INT,

  ejecutivo VARCHAR(100),                               -- quien compra (el usuario que la crea)
  ejecutivo_fono VARCHAR(20),
  ejecutivo_email VARCHAR(100),

  neto INT NOT NULL DEFAULT 0,
  iva_porcentaje DECIMAL(5,2) NOT NULL DEFAULT 19,
  iva INT NOT NULL DEFAULT 0,
  total INT NOT NULL DEFAULT 0,

  orden_id INT,                                         -- OT desde la que se creó la orden de compra (opcional)
  orden_numero VARCHAR(50),
  guia VARCHAR(30),                                     -- N° de guía de despacho (se escribe en la OT y viaja a los documentos)
  factura VARCHAR(30),                                  -- N° de factura (idem)

  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_oc_folio (folio),
  INDEX idx_oc_orden_id (orden_id),
  INDEX idx_oc_cliente_id (cliente_id),
  INDEX idx_oc_contacto (contacto_id),
  INDEX idx_oc_direccion (direccion_id),
  INDEX idx_oc_estado (estado),
  INDEX idx_oc_valido_hasta (fecha_valido_hasta),
  FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE SET NULL,
  FOREIGN KEY (orden_id) REFERENCES ordenes_trabajo(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Una fila por ítem de la orden de compra; `total` = cantidad × neto con el descuento (porcentaje), en pesos.
CREATE TABLE IF NOT EXISTS ordenes_compra_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  orden_compra_id INT NOT NULL,
  orden INT NOT NULL DEFAULT 0,
  sku VARCHAR(100),
  detalle TEXT,
  descripcion TEXT,
  cantidad DECIMAL(12,2) NOT NULL DEFAULT 1,
  neto INT NOT NULL DEFAULT 0,
  descuento DECIMAL(5,2) NOT NULL DEFAULT 0,
  total INT NOT NULL DEFAULT 0,
  INDEX idx_oc_items_orden_compra (orden_compra_id),
  FOREIGN KEY (orden_compra_id) REFERENCES ordenes_compra(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- INFORMES TÉCNICOS (v2.258)
-- ============================================
-- Carta al cliente (para gestionar un cambio de equipo o un reclamo) que se crea desde una OT. Guarda una copia (snapshot) del
-- cliente (empresa o persona) con su contacto y dirección (mismas columnas y vínculos que la cotización y la OC) y de los 9 datos de
-- la OT que lleva: equipo, marca, modelo, serie, nivel de tinta, contador de páginas, N° de OT, fecha de ingreso y falla.
-- No tiene ítems ni montos. El folio parte en 1.
CREATE TABLE IF NOT EXISTS informes_tecnicos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  folio INT NOT NULL UNIQUE,
  fecha_emision DATE NOT NULL,
  atencion VARCHAR(200),

  cliente VARCHAR(200) NOT NULL,
  rut VARCHAR(20),
  fono_principal VARCHAR(50),
  email VARCHAR(100),
  cliente_tipo VARCHAR(10) DEFAULT 'EMPRESA',
  cliente_id INT,

  contacto VARCHAR(200),
  fono_contacto VARCHAR(50),
  email_contacto VARCHAR(100),
  cargo_contacto VARCHAR(100),
  contacto_id INT,

  direccion VARCHAR(300),
  ciudad VARCHAR(100),
  comuna VARCHAR(100),
  direccion_id INT,

  equipo VARCHAR(100),
  marca VARCHAR(100),
  modelo VARCHAR(100),
  serie VARCHAR(100),
  nivel_tinta VARCHAR(100),
  contador_paginas VARCHAR(50),
  fecha_ingreso DATE,
  falla TEXT,
  conclusion TEXT,

  ejecutivo VARCHAR(100),
  ejecutivo_fono VARCHAR(20),
  ejecutivo_email VARCHAR(100),

  orden_id INT,
  orden_numero VARCHAR(50),
  guia VARCHAR(30),                                     -- N° de guía de despacho (se escribe en la OT y viaja a los documentos)
  factura VARCHAR(30),                                  -- N° de factura (idem)

  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_inf_folio (folio),
  INDEX idx_inf_cliente_id (cliente_id),
  INDEX idx_inf_contacto (contacto_id),
  INDEX idx_inf_direccion (direccion_id),
  INDEX idx_inf_orden_id (orden_id),
  FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE SET NULL,
  FOREIGN KEY (orden_id) REFERENCES ordenes_trabajo(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- ADJUNTOS DE LA ORDEN DE TRABAJO (v2.186)
-- ============================================
-- Un registro por archivo (imagen o PDF), aparte de la OT: se suben y se bajan de a uno y guardar la OT
-- no los vuelve a enviar. `miniatura` es una imagen pequena (data URL) para mostrar sin bajar el archivo.
-- Antes iban como JSON base64 en ordenes_trabajo.adjunto (se migran al abrir la OT en Editar).
CREATE TABLE IF NOT EXISTS orden_adjuntos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  orden_id INT NOT NULL,
  nombre VARCHAR(255) NOT NULL,
  tipo VARCHAR(100) NOT NULL,
  tamano INT NOT NULL,
  miniatura TEXT,
  archivo LONGBLOB NOT NULL,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_oa_orden (orden_id),
  FOREIGN KEY (orden_id) REFERENCES ordenes_trabajo(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- TABLA DE APUNTES (calendario del inicio)
-- ============================================
-- Apuntes personales por fecha: cada usuario ve solo los suyos (`usuario` es el login del token; sin clave foránea a propósito:
-- así el SQL de Neon no depende de que `usuarios.usuario` sea único, y un apunte huérfano nunca se muestra a nadie).
CREATE TABLE IF NOT EXISTS apuntes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(50) NOT NULL,
  fecha DATE NOT NULL,
  texto TEXT NOT NULL,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_apuntes_usuario_fecha (usuario, fecha)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
