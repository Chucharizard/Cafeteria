| table_name        | ordinal_position | column_name         | data_type                   | is_nullable | column_default                                | character_maximum_length |
| ----------------- | ---------------- | ------------------- | --------------------------- | ----------- | --------------------------------------------- | ------------------------ |
| categorias        | 1                | id                  | integer                     | NO          | nextval('categorias_id_seq'::regclass)        | null                     |
| categorias        | 2                | nombre              | character varying           | YES         | null                                          | 100                      |
| categorias        | 3                | estado              | boolean                     | YES         | null                                          | null                     |
| clientes          | 1                | id                  | integer                     | NO          | nextval('clientes_id_seq'::regclass)          | null                     |
| clientes          | 2                | nombre              | character varying           | YES         | null                                          | 100                      |
| clientes          | 3                | estado              | boolean                     | YES         | null                                          | null                     |
| clientes          | 4                | direccion           | text                        | YES         | null                                          | null                     |
| clientes          | 5                | preferenciacontacto | character varying           | YES         | null                                          | 100                      |
| clientes          | 6                | telefono            | character varying           | YES         | null                                          | 50                       |
| clientes          | 7                | contrasena          | character varying           | YES         | null                                          | 100                      |
| cocineros         | 1                | id                  | integer                     | NO          | nextval('cocineros_id_seq'::regclass)         | null                     |
| cocineros         | 2                | nombre              | character varying           | YES         | null                                          | 100                      |
| cocineros         | 3                | telefono            | character varying           | YES         | null                                          | 50                       |
| cocineros         | 4                | turno               | character varying           | YES         | null                                          | 50                       |
| cocineros         | 5                | estado              | boolean                     | YES         | null                                          | null                     |
| delivery          | 1                | id                  | integer                     | NO          | nextval('delivery_id_seq'::regclass)          | null                     |
| delivery          | 2                | nombre              | character varying           | YES         | null                                          | 100                      |
| delivery          | 3                | telefono            | character varying           | YES         | null                                          | 50                       |
| delivery          | 4                | estado              | boolean                     | YES         | null                                          | null                     |
| detallepedidoweb  | 1                | id                  | integer                     | NO          | nextval('detallepedidoweb_id_seq'::regclass)  | null                     |
| detallepedidoweb  | 2                | pedidowebid         | integer                     | YES         | null                                          | null                     |
| detallepedidoweb  | 3                | productoid          | integer                     | YES         | null                                          | null                     |
| detallepedidoweb  | 4                | cantidad            | integer                     | YES         | null                                          | null                     |
| detallepedidoweb  | 5                | preciounitario      | numeric                     | YES         | null                                          | null                     |
| detalleventas     | 1                | id                  | integer                     | NO          | nextval('detalleventas_id_seq'::regclass)     | null                     |
| detalleventas     | 2                | ventaid             | integer                     | YES         | null                                          | null                     |
| detalleventas     | 3                | productoid          | integer                     | YES         | null                                          | null                     |
| detalleventas     | 4                | cantidad            | integer                     | YES         | null                                          | null                     |
| detalleventas     | 5                | preciounitario      | numeric                     | YES         | null                                          | null                     |
| detalleventas     | 6                | subtotal            | numeric                     | YES         | null                                          | null                     |
| logusuario        | 1                | id                  | integer                     | NO          | nextval('logusuario_id_seq'::regclass)        | null                     |
| logusuario        | 2                | usuario             | character varying           | YES         | null                                          | 100                      |
| logusuario        | 3                | fecha               | timestamp without time zone | YES         | null                                          | null                     |
| logusuario        | 4                | accion              | text                        | YES         | null                                          | null                     |
| logusuario        | 5                | plataforma          | character varying           | YES         | null                                          | 50                       |
| mesas             | 1                | id                  | integer                     | NO          | nextval('mesas_id_seq'::regclass)             | null                     |
| mesas             | 2                | nombre              | character varying           | YES         | null                                          | 50                       |
| mesas             | 3                | imagenpath          | text                        | YES         | null                                          | null                     |
| mesas             | 4                | ocupada             | boolean                     | YES         | null                                          | null                     |
| mesas             | 5                | estado              | boolean                     | YES         | null                                          | null                     |
| mesas             | 6                | capacidad           | integer                     | YES         | null                                          | null                     |
| mesas             | 7                | notas               | text                        | YES         | null                                          | null                     |
| mesas             | 8                | meseroid            | integer                     | YES         | null                                          | null                     |
| meseros           | 1                | id                  | integer                     | NO          | nextval('meseros_id_seq'::regclass)           | null                     |
| meseros           | 2                | nombre              | character varying           | YES         | null                                          | 100                      |
| meseros           | 3                | telefono            | character varying           | YES         | null                                          | 50                       |
| meseros           | 4                | estado              | boolean                     | YES         | null                                          | null                     |
| meseros           | 5                | turno               | character varying           | YES         | null                                          | 50                       |
| notificaciones    | 1                | id                  | integer                     | NO          | nextval('notificaciones_id_seq'::regclass)    | null                     |
| notificaciones    | 2                | usuarioid           | character varying           | YES         | null                                          | 100                      |
| notificaciones    | 3                | mensaje             | text                        | YES         | null                                          | null                     |
| notificaciones    | 4                | fecha               | timestamp without time zone | YES         | null                                          | null                     |
| notificaciones    | 5                | estado              | boolean                     | YES         | null                                          | null                     |
| pagosonline       | 1                | id                  | integer                     | NO          | nextval('pagosonline_id_seq'::regclass)       | null                     |
| pagosonline       | 2                | pedidowebid         | integer                     | YES         | null                                          | null                     |
| pagosonline       | 3                | fecha               | timestamp without time zone | YES         | null                                          | null                     |
| pagosonline       | 4                | monto               | numeric                     | YES         | null                                          | null                     |
| pagosonline       | 5                | metodo              | character varying           | YES         | null                                          | 50                       |
| pagosonline       | 6                | estado              | boolean                     | YES         | null                                          | null                     |
| pedidosmesa       | 1                | id                  | integer                     | NO          | nextval('pedidosmesa_id_seq'::regclass)       | null                     |
| pedidosmesa       | 2                | mesaid              | integer                     | YES         | null                                          | null                     |
| pedidosmesa       | 3                | productoid          | integer                     | YES         | null                                          | null                     |
| pedidosmesa       | 4                | cantidad            | integer                     | YES         | null                                          | null                     |
| pedidosmesa       | 5                | meseroid            | integer                     | YES         | null                                          | null                     |
| pedidosmesa       | 6                | cocineroid          | integer                     | YES         | null                                          | null                     |
| pedidosmesa       | 7                | fechapedido         | timestamp without time zone | YES         | null                                          | null                     |
| pedidosweb        | 1                | id                  | integer                     | NO          | nextval('pedidosweb_id_seq'::regclass)        | null                     |
| pedidosweb        | 2                | clienteid           | integer                     | YES         | null                                          | null                     |
| pedidosweb        | 3                | mesaid              | integer                     | YES         | null                                          | null                     |
| pedidosweb        | 4                | fecha               | timestamp without time zone | YES         | null                                          | null                     |
| pedidosweb        | 5                | estado              | character varying           | YES         | null                                          | 50                       |
| pedidosweb        | 6                | tipo                | character varying           | YES         | null                                          | 50                       |
| pedidosweb        | 7                | metodopago          | character varying           | YES         | null                                          | 50                       |
| pedidosweb        | 8                | total               | numeric                     | YES         | null                                          | null                     |
| pedidosweb        | 9                | notas               | text                        | YES         | null                                          | null                     |
| pedidosweb        | 10               | tipopedido          | character varying           | YES         | null                                          | 50                       |
| pedidosweb        | 11               | plataforma          | character varying           | YES         | null                                          | 50                       |
| pedidosweb        | 12               | direccionentrega    | text                        | YES         | null                                          | null                     |
| pedidosweb        | 13               | estadopago          | character varying           | YES         | null                                          | 50                       |
| pedidosweb        | 14               | deliveryid          | integer                     | YES         | null                                          | null                     |
| pedidosweb        | 15               | fechapedido         | timestamp without time zone | YES         | null                                          | null                     |
| productos         | 1                | id                  | integer                     | NO          | nextval('productos_id_seq'::regclass)         | null                     |
| productos         | 2                | nombre              | character varying           | YES         | null                                          | 100                      |
| productos         | 3                | precio              | numeric                     | YES         | null                                          | null                     |
| productos         | 4                | categoriaid         | integer                     | YES         | null                                          | null                     |
| productos         | 5                | imagenpath          | text                        | YES         | null                                          | null                     |
| productos         | 6                | stock               | integer                     | YES         | null                                          | null                     |
| productos         | 7                | estado              | boolean                     | YES         | null                                          | null                     |
| productos         | 8                | fechaingreso        | timestamp without time zone | YES         | null                                          | null                     |
| productos         | 9                | caducidaddias       | integer                     | YES         | null                                          | null                     |
| productos         | 10               | descripcion         | text                        | YES         | null                                          | null                     |
| promociones       | 1                | id                  | integer                     | NO          | nextval('promociones_id_seq'::regclass)       | null                     |
| promociones       | 2                | nombre              | character varying           | YES         | null                                          | 100                      |
| promociones       | 3                | descripcion         | text                        | YES         | null                                          | null                     |
| promociones       | 4                | fechainicio         | date                        | YES         | null                                          | null                     |
| promociones       | 5                | fechafin            | date                        | YES         | null                                          | null                     |
| promociones       | 6                | descuentoporcentaje | numeric                     | YES         | null                                          | null                     |
| promociones       | 7                | estado              | boolean                     | YES         | null                                          | null                     |
| promocionproducto | 1                | id                  | integer                     | NO          | nextval('promocionproducto_id_seq'::regclass) | null                     |
| promocionproducto | 2                | promocionid         | integer                     | YES         | null                                          | null                     |
| promocionproducto | 3                | productoid          | integer                     | YES         | null                                          | null                     |
| reservas          | 1                | id                  | integer                     | NO          | nextval('reservas_id_seq'::regclass)          | null                     |
| reservas          | 2                | mesaid              | integer                     | YES         | null                                          | null                     |
| reservas          | 3                | fecha               | date                        | YES         | null                                          | null                     |
| reservas          | 4                | horainicio          | time without time zone      | YES         | null                                          | null                     |
| reservas          | 5                | horafin             | time without time zone      | YES         | null                                          | null                     |
| reservas          | 6                | nombrecliente       | character varying           | YES         | null                                          | 100                      |
| reservas          | 7                | telefonocliente     | character varying           | YES         | null                                          | 50                       |
| reservas          | 8                | estado              | boolean                     | YES         | null                                          | null                     |
| reservas          | 9                | clienteid           | integer                     | YES         | null                                          | null                     |
| turnosmesero      | 1                | id                  | integer                     | NO          | nextval('turnosmesero_id_seq'::regclass)      | null                     |
| turnosmesero      | 2                | meseroid            | integer                     | YES         | null                                          | null                     |
| turnosmesero      | 3                | horainicio          | time without time zone      | YES         | null                                          | null                     |
| turnosmesero      | 4                | horafin             | time without time zone      | YES         | null                                          | null                     |
| turnosmesero      | 5                | diasemana           | character varying           | YES         | null                                          | 50                       |
| usuarios          | 1                | usuario             | character varying           | NO          | null                                          | 100                      |
| usuarios          | 2                | password            | character varying           | YES         | null                                          | 100                      |
| usuarios          | 4                | estado              | boolean                     | YES         | null                                          | null                     |
| usuarios          | 5                | tipousuario         | smallint                    | YES         | null                                          | null                     |
| ventas            | 1                | id                  | integer                     | NO          | nextval('ventas_id_seq'::regclass)            | null                     |
| ventas            | 2                | fecha               | timestamp without time zone | YES         | null                                          | null                     |
| ventas            | 3                | total               | numeric                     | YES         | null                                          | null                     |
| ventas            | 4                | pago                | numeric                     | YES         | null                                          | null                     |
| ventas            | 5                | cambio              | numeric                     | YES         | null                                          | null                     |
| ventas            | 6                | origenpedido        | character varying           | YES         | null                                          | 50                       |
| ventas            | 7                | estadococina        | character varying           | YES         | null                                          | 50                       |
| ventas            | 8                | nombrecliente       | character varying           | YES         | null                                          | 100                      |
| ventas            | 9                | mesaid              | integer                     | YES         | null                                          | null                     |
| ventas            | 10               | tipopago            | character varying           | YES         | null                                          | 50                       |
| ventas            | 11               | plataforma          | character varying           | YES         | null                                          | 50                       |
| ventas            | 12               | promocionid         | integer                     | YES         | null                                          | null                     |