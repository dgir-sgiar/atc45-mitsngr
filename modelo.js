export const MODELO = {
  "opts": {
    "list_eve": {
      "GEN_SIS": "SISMO",
      "GEN_INUN": "INUNDACIONES",
      "GEN_MM": "MOVIMIENTOS EN MASA"
    },
    "list_rol": {
      "DE_PR": "PROPIETARIO",
      "DE_ARR": "ARRENDATARIO",
      "DE_INF": "INFORMANTE",
      "DE_OTR": "OTRO"
    },
    "list_si_no": {
      "SI": "SI",
      "NO": "NO"
    },
    "list_cp": {
      "DDE_OR": "OCUPACIÓN REGULAR",
      "DDE_OI": "OCUPACIÓN IRREGULAR"
    },
    "list_to": {
      "DDE_RE": "RESIDENCIAL",
      "DDE_CO": "COMERCIAL",
      "DDE_SSC": "SERVICIO SOCIAL",
      "DDE_SSG": "SERVICIOS DE SEGURIDAD",
      "DDE_ADP": "ADMINISTRACIÓN PÚBLICA",
      "DDE_SHT": "SERVICIOS DE HOTELERÍA",
      "DDE_OTR": "OTRO"
    },
    "list_oc_res": {
      "UNIFAMILIAR": "UNIFAMILIAR",
      "MULTIFAMILIAR": "MULTIFAMILIAR"
    },
    "list_mpse": {
      "DDE_TO_MA": "MADERA",
      "DDE_TO_ME": "METÁLICA",
      "DDE_TO_MO": "MODULAR PREFABRICADA",
      "DDE_TO_HO": "HORMIGÓN ARMADO",
      "DDE_TO_COH": "CON MUROS DE HORMIGÓN",
      "DDE_TO_MAMRE": "MAMPOSTERÍA SIN REFUERZO ESTRUCTURAL",
      "DDE_TO_MACRE": "MAMPOSTERÍA CON REFUERZO ESTRUCTURAL",
      "DDE_TO_AT": "ADOBE/TAPIAL",
      "DDE_TO_PR": "PRECARIA",
      "DDE_TO_OTR": "OTRO"
    },
    "list_ai": {
      "DDE_SE": "SOLO EXTERIOR",
      "DDE_EEE": "EXTERIOR E INTERIOR"
    },
    "list_nc_si": {
      "NC_CT": "COLAPSO TOTAL",
      "NC_CP_SI": "COLAPSO PARCIAL"
    },
    "list_nc_no": {
      "NC_CP_NO": "AFECTACIÓN PARCIAL",
      "NC_CP": "NINGÚN TIPO DE COLAPSO"
    },
    "list_califi": {
      "EFP_NI": "NINGUNA",
      "EFP_PO": "POCA",
      "EFP_MO": "MODERADA",
      "EFP_SE": "SEVERA"
    },
    "list_clas_eva": {
      "US_PERMITIDO": "USO PERMITIDO (PANCARTA VERDE)",
      "US_RESTRINGIDO": "USO RESTRINGIDO (PANCARTA AMARILLA)",
      "US_PROHIBIDO": "USO PROHIBIDO (PANCARTA ROJA)"
    },
    "list_tip_pred": {
      "UNIPROPIEDAD": "UNIPROPIEDAD",
      "PROP_HORIZ": "PROPIEDAD HORIZONTAL",
      "DER_ACCNS": "DERECHOS Y ACCIONES"
    },
    "list_dano": {
      "BAJO_MENOS_10": "BAJO MENOS 10%",
      "MED_50": "MEDIO HASTA 50 %",
      "MAS_50": "MÁS DEL 50 %"
    },
    "list_acc_emer_pat": {
      "ACORDONAR": "ACORDONAR",
      "APUNTALAR": "APUNTALAR",
      "CUBRIR_T": "CUBRIR TEMPORALMENTE",
      "PROTEGER_PM": "PROTEGER PINTURA MURAL",
      "PROTEGER_DA": "PROTEGER DECORACIÓN ARQUITECTÓNICA",
      "RETIRO_ES": "RETIRO DE ESCOMBROS",
      "LIBER_PAR": "LIBERACIÓN PARCIAL",
      "DEMOL_TOT": "DEMOLICIÓN TOTAL",
      "OTROS": "OTROS"
    },
    "tip_evento": {
      "INCENDIO ESTRUCTURAL": "INCENDIO ESTRUCTURAL",
      "ACTIVIDAD VOLCÁNICA": "ACTIVIDAD VOLCÁNICA",
      "ALUVIÓN": "ALUVIÓN",
      "DESLIZAMIENTO": "DESLIZAMIENTO",
      "HUNDIMIENTO": "HUNDIMIENTO",
      "SISMO": "SISMO",
      "INUNDACIÓN": "INUNDACIÓN",
      "LLUVIA INTENSA": "LLUVIA INTENSA",
      "SOCAVAMIENTO": "SOCAVAMIENTO",
      "TSUNAMI": "TSUNAMI",
      "OTROS": "OTROS"
    },
    "list_ea_tia": {
      "INS_ELEC": "INSTALACIONES ELÉCTRICAS",
      "INS_HIDR": "INSTALACIONES HIDROSANITARIAS",
      "INS_APOT": "INSTALACIONES DE AGUA POTABLE"
    }
  },
  "f": [
    {
      "i": 19,
      "n": "de_rol",
      "type": "select_one",
      "list": "list_rol",
      "section": 0,
      "label": "ROL DEL ENCUESTADO",
      "when": [],
      "req": true,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 20,
      "n": "de_otros",
      "type": "text",
      "section": 0,
      "label": "ESPECIFIQUE OTRO",
      "when": [
        [
          [
            "de_rol",
            "DE_OTR"
          ]
        ]
      ],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 21,
      "n": "de_nom",
      "type": "text",
      "section": 0,
      "label": "NOMBRE",
      "when": [],
      "req": true,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 22,
      "n": "de_ape",
      "type": "text",
      "section": 0,
      "label": "APELLIDO",
      "when": [],
      "req": true,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 23,
      "n": "de_nci",
      "type": "text",
      "section": 0,
      "label": "NÚMERO DE CÉDULA DE IDENTIDAD",
      "when": [],
      "req": true,
      "rx": "^[0-9]{10}$",
      "msg": "Colocar los 10 caracteres correspondientes a la CI",
      "hint": "",
      "len": 10
    },
    {
      "i": 24,
      "n": "de_tc",
      "type": "text",
      "section": 0,
      "label": "TELÉFONO DE CONTACTO",
      "when": [],
      "req": true,
      "rx": "^[0-9]{9,10}$",
      "msg": "Colocar correctamente los 10 o 9 dígitos dependiendo si es número celular o convencional",
      "hint": "",
      "len": 10
    },
    {
      "i": 30,
      "n": "dp_np",
      "type": "text",
      "section": 1,
      "label": "NOMBRES DEL PROPIETARIO",
      "when": [
        [
          [
            "de_rol",
            "DE_OTR"
          ],
          [
            "de_rol",
            "DE_INF"
          ],
          [
            "de_rol",
            "DE_ARR"
          ]
        ]
      ],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 31,
      "n": "dp_ap",
      "type": "text",
      "section": 1,
      "label": "APELLIDOS DEL PROPIETARIO",
      "when": [
        [
          [
            "de_rol",
            "DE_OTR"
          ],
          [
            "de_rol",
            "DE_INF"
          ],
          [
            "de_rol",
            "DE_ARR"
          ]
        ]
      ],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 32,
      "n": "dp_ncip",
      "type": "text",
      "section": 1,
      "label": "NÚMERO DE CÉDULA DE IDENTIDAD DEL PROPIETARIO",
      "when": [
        [
          [
            "de_rol",
            "DE_OTR"
          ],
          [
            "de_rol",
            "DE_INF"
          ],
          [
            "de_rol",
            "DE_ARR"
          ]
        ]
      ],
      "req": false,
      "rx": "^[0-9]{10}$",
      "msg": "Colocar los 10 caracteres correspondientes a la CI",
      "hint": "",
      "len": 10
    },
    {
      "i": 33,
      "n": "dp_tcp",
      "type": "text",
      "section": 1,
      "label": "TELÉFONO DE CONTACTO DEL PROPIETARIO",
      "when": [
        [
          [
            "de_rol",
            "DE_OTR"
          ],
          [
            "de_rol",
            "DE_INF"
          ],
          [
            "de_rol",
            "DE_ARR"
          ]
        ]
      ],
      "req": false,
      "rx": "^[0-9]{9,10}$",
      "msg": "Colocar correctamente los 10 o 9 dígitos dependiendo si es número celular o convencional",
      "hint": "",
      "len": 10
    },
    {
      "i": 46,
      "n": "ub_barr",
      "type": "text",
      "section": 2,
      "label": "BARRIO O SECTOR",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 48,
      "n": "ubicacion",
      "type": "geopoint",
      "section": 2,
      "label": "UBICACIÓN GEOGRÁFICA",
      "when": [],
      "req": true,
      "rx": "",
      "msg": "No se puede tomar la coordenada hasta que su precisión sea menor a 15 metros",
      "hint": "",
      "len": 0
    },
    {
      "i": 57,
      "n": "dde_cpcc",
      "type": "text",
      "section": 3,
      "label": "NÚMERO DE PREDIO / CLAVE CATASTRAL",
      "when": [],
      "req": false,
      "rx": "^[0-9]{1,14}$",
      "msg": "Ingrese de 1 a 14 dígitos.",
      "hint": "",
      "len": 0
    },
    {
      "i": 58,
      "n": "dde_aeh",
      "type": "select_one",
      "list": "list_si_no",
      "section": 3,
      "label": "ACTUALMENTE ESTÁ HABITADA",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 59,
      "n": "dde_mi",
      "type": "select_one",
      "list": "list_si_no",
      "section": 3,
      "label": "VIVIENDA MIDUVI",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 60,
      "n": "dde_cp",
      "type": "select_one",
      "list": "list_cp",
      "section": 3,
      "label": "CONDICIÓN DE LA POSESIÓN DEL PREDIO/SOLAR/OTRO",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 62,
      "n": "dde_tip_pred",
      "type": "select_one",
      "list": "list_tip_pred",
      "section": 3,
      "label": "TIPOLOGÍA DEL PREDIO",
      "when": [
        [
          [
            "dde_cp",
            "DDE_OR"
          ]
        ]
      ],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 64,
      "n": "dde_to",
      "type": "select_multiple",
      "list": "list_to",
      "section": 3,
      "label": "TIPO DE OCUPACIÓN",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 72,
      "n": "dde_ot",
      "type": "text",
      "section": 3,
      "label": "ESPECIFIQUE OTRO",
      "when": [
        [
          [
            "dde_to",
            "DDE_OTR"
          ]
        ]
      ],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 74,
      "n": "dde_ocu_res",
      "type": "select_one",
      "list": "list_oc_res",
      "section": 3,
      "label": "¿SU OCUPACIÓN RESIDENCIAL ES?",
      "when": [
        [
          [
            "dde_to",
            "DDE_RE"
          ]
        ]
      ],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 76,
      "n": "dde_nps",
      "type": "integer",
      "section": 3,
      "label": "NÚMERO DE PISOS SOBRE EL SUELO",
      "when": [],
      "req": false,
      "rx": "^(?:[0-9]|[1-9][0-9])$",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 77,
      "n": "dde_sbf",
      "type": "integer",
      "section": 3,
      "label": "NÚMERO DE SUBSUELOS",
      "when": [],
      "req": false,
      "rx": "^(?:[0-9])$",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 78,
      "n": "dde_terr",
      "type": "integer",
      "section": 3,
      "label": "ÁREA DE TERRENO",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "aproximada en metros cuadrados",
      "len": 0
    },
    {
      "i": 79,
      "n": "dde_ac",
      "type": "integer",
      "section": 3,
      "label": "ÁREA DE CONSTRUCCIÓN",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "aproximada en metros cuadrados",
      "len": 0
    },
    {
      "i": 81,
      "n": "dde_ai",
      "type": "select_one",
      "list": "list_ai",
      "section": 3,
      "label": "ÁREAS INSPECCIONADAS",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 83,
      "n": "dde_mpse",
      "type": "select_multiple",
      "list": "list_mpse",
      "section": 3,
      "label": "MATERIAL PREDOMINANTE DEL SISTEMA ESTRUCTURAL",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 94,
      "n": "dde_mp_otros",
      "type": "text",
      "section": 3,
      "label": "ESPECIFIQUE OTRO",
      "when": [
        [
          [
            "dde_mpse",
            "DDE_TO_OTR"
          ]
        ]
      ],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 100,
      "n": "tip_ip",
      "type": "select_one",
      "list": "list_si_no",
      "section": 4,
      "label": "¿ES UN INMUEBLE PATRIMONIAL?",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 101,
      "n": "tip_cbc",
      "type": "select_one",
      "list": "list_si_no",
      "section": 4,
      "label": "¿ES UN CONTENEDOR DE BIENES CULTURALES?",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 103,
      "n": "anho_const",
      "type": "integer",
      "section": 4,
      "label": "AÑO DE CONSTRUCCIÓN",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ],
          [
            "tip_cbc",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "^[0-9]{4}$",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 104,
      "n": "note1",
      "type": "note",
      "section": 4,
      "label": "NOTA: Llenar la ficha complementaría del Instituto Nacional de Patrimonio Cultural (INPC) denominada ¨FICHA EVALUACIÓN RÁPIDA POST EVENTO CONTENEDORES DE BIENES CULTURALES¨.",
      "when": [
        [
          [
            "tip_cbc",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 106,
      "n": "elem_estruc",
      "type": "select_one",
      "list": "list_dano",
      "section": 4,
      "label": "ELEMENTOS ESTRUCTURALES",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "Desplomados/pandeados/agrietados/fisurados/flejados etc.",
      "len": 0
    },
    {
      "i": 107,
      "n": "elem_estruc_desc",
      "type": "text",
      "section": 4,
      "label": "DESCRIPCIÓN",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 108,
      "n": "mampos",
      "type": "select_one",
      "list": "list_dano",
      "section": 4,
      "label": "MAMPOSTERÍAS",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "Presencia de desplomes/grietas/fisuras/abombamientos/ colapso, etc.",
      "len": 0
    },
    {
      "i": 109,
      "n": "mampos_desc",
      "type": "text",
      "section": 4,
      "label": "DESCRIPCIÓN",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 110,
      "n": "fachad",
      "type": "select_one",
      "list": "list_dano",
      "section": 4,
      "label": "FACHADAS",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "Cornisas y otros elementos decorativos que puedan desprenderse",
      "len": 0
    },
    {
      "i": 111,
      "n": "fachad_desc",
      "type": "text",
      "section": 4,
      "label": "DESCRIPCIÓN",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 112,
      "n": "cubiert",
      "type": "select_one",
      "list": "list_dano",
      "section": 4,
      "label": "CUBIERTA",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "Colapso/ desplome elementos estructurales, hundimiento/ caída de recubrimientos, etc.",
      "len": 0
    },
    {
      "i": 113,
      "n": "cubiert_desc",
      "type": "text",
      "section": 4,
      "label": "DESCRIPCIÓN",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 114,
      "n": "tor_cup_etc",
      "type": "select_one",
      "list": "list_dano",
      "section": 4,
      "label": "TORRES, CÚPULAS, CAMPANARIOS, ETC.",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 115,
      "n": "tor_cup_etc_desc",
      "type": "text",
      "section": 4,
      "label": "DESCRIPCIÓN",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 116,
      "n": "pisos",
      "type": "select_one",
      "list": "list_dano",
      "section": 4,
      "label": "PISOS Y ENTREPISOS",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "Colapso, desplome, pandeo, rotura, etc.",
      "len": 0
    },
    {
      "i": 117,
      "n": "pisos_desc",
      "type": "text",
      "section": 4,
      "label": "DESCRIPCIÓN",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 118,
      "n": "instala",
      "type": "select_one",
      "list": "list_dano",
      "section": 4,
      "label": "INSTALACIONES",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "AA PP/ AA SS, energía eléctrica, gas, sistemas de seguridad, etc.",
      "len": 0
    },
    {
      "i": 119,
      "n": "instala_desc",
      "type": "text",
      "section": 4,
      "label": "DESCRIPCIÓN",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 120,
      "n": "patr_otros",
      "type": "select_one",
      "list": "list_dano",
      "section": 4,
      "label": "OTROS",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 121,
      "n": "patr_otros_desc",
      "type": "text",
      "section": 4,
      "label": "DESCRIPCIÓN",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 124,
      "n": "ae",
      "type": "select_multiple",
      "list": "list_acc_emer_pat",
      "section": 4,
      "label": "ACCIONES EMERGENTES",
      "when": [
        [
          [
            "tip_ip",
            "SI"
          ],
          [
            "tip_cbc",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 134,
      "n": "ae_otros_text",
      "type": "text",
      "section": 4,
      "label": "DESCRIBA BREVEMENTE",
      "when": [
        [
          [
            "ae",
            "OTROS"
          ]
        ]
      ],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 142,
      "n": "cde_ed",
      "type": "select_one",
      "list": "list_si_no",
      "section": 5,
      "label": "EDIFICACIÓN DESTRUIDA",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 143,
      "n": "cde_nc_si",
      "type": "select_one",
      "list": "list_nc_si",
      "section": 5,
      "label": "NIVEL DE COLAPSO",
      "when": [
        [
          [
            "cde_ed",
            "SI"
          ]
        ]
      ],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 144,
      "n": "cde_nc_no",
      "type": "select_one",
      "list": "list_nc_no",
      "section": 5,
      "label": "NIVEL DE COLAPSO",
      "when": [
        [
          [
            "cde_ed",
            "NO"
          ]
        ]
      ],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 145,
      "n": "cde_edi_des",
      "type": "select_one",
      "list": "list_si_no",
      "section": 5,
      "label": "EDIFICACIÓN DESPLAZADA/SEPULTADA",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 147,
      "n": "cde_obs",
      "type": "text",
      "section": 5,
      "label": "OBSERVACIONES",
      "when": [],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 155,
      "n": "cde_aee",
      "type": "select_one",
      "list": "list_califi",
      "section": 6,
      "label": "EDIFICACIÓN FUERA DE PLOMO",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 157,
      "n": "cde_am",
      "type": "select_one",
      "list": "list_califi",
      "section": 6,
      "label": "AGRIETAMIENTO O AFECTACIÓN EN ELEMENTOS ESTRUCTURALES",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 159,
      "n": "cde_fad",
      "type": "select_one",
      "list": "list_califi",
      "section": 6,
      "label": "AGRIETAMIENTO EN MAMPOSTERÍA",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 161,
      "n": "cde_efp",
      "type": "select_one",
      "list": "list_califi",
      "section": 6,
      "label": "FALLA O ASENTAMIENTOS DIFERENCIALES EN LA CIMENTACIÓN",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 170,
      "n": "ea_dfea",
      "type": "select_one",
      "list": "list_califi",
      "section": 6,
      "label": "DAÑOS EN FACHADA U OTRO ELEMENTO QUE AMENAZA CON CAER",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 172,
      "n": "ea_dres",
      "type": "select_one",
      "list": "list_califi",
      "section": 6,
      "label": "DAÑOS EN REVESTIMIENTO POR EFECTOS DE SATURACIÓN",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 174,
      "n": "ea_di",
      "type": "select_one",
      "list": "list_califi",
      "section": 6,
      "label": "DAÑOS EN INSTALACIONES",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "agua, saneamiento, luz",
      "len": 0
    },
    {
      "i": 177,
      "n": "ea_tia",
      "type": "select_multiple",
      "list": "list_ea_tia",
      "section": 6,
      "label": "TIPO DE INSTALACIÓN CON AFECTACIÓN",
      "when": [
        [
          [
            "ea_di",
            "EFP_MO"
          ],
          [
            "ea_di",
            "EFP_SE"
          ]
        ]
      ],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 191,
      "n": "pg_pgemt",
      "type": "select_one",
      "list": "list_califi",
      "section": 7,
      "label": "EROSIÓN / MOVIMIENTO DE TALUD / FALLA EN TALUD",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "Evaluar conforme al evento seleccionado",
      "len": 0
    },
    {
      "i": 194,
      "n": "pg_asl",
      "type": "select_one",
      "list": "list_califi",
      "section": 7,
      "label": "ASENTAMIENTOS, SUBSIDENCIA, LICUACIÓN",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "Evaluar conforme al evento seleccionado",
      "len": 0
    },
    {
      "i": 197,
      "n": "pg_gtc",
      "type": "select_one",
      "list": "list_califi",
      "section": 7,
      "label": "GRIETAS EN EL TERRENO CIRCUNDANTE",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "Evaluar conforme al evento seleccionado",
      "len": 0
    },
    {
      "i": 206,
      "n": "et_leasai",
      "type": "select_one",
      "list": "list_califi",
      "section": 7,
      "label": "LÍNEAS ELÉCTRICAS CAÍDAS/ACCESORIOS SUMERGIDOS/ÁRBOLES INCLINADOS",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "qué afecte a la edificación",
      "len": 0
    },
    {
      "i": 208,
      "n": "et_sba",
      "type": "select_one",
      "list": "list_califi",
      "section": 7,
      "label": "SERVICIOS BÁSICOS AFECTADOS",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "qué afecte a la edificación",
      "len": 0
    },
    {
      "i": 210,
      "n": "et_mesa",
      "type": "select_one",
      "list": "list_califi",
      "section": 7,
      "label": "MATERIAL Y/O ESCOMBROS ACUMLADOS",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 216,
      "n": "cde_ecoe_obs",
      "type": "text",
      "section": 7,
      "label": "OBSERVACIONES",
      "when": [],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 238,
      "n": "clas_eva",
      "type": "select_one",
      "list": "list_clas_eva",
      "section": 8,
      "label": "CLASIFICACIÓN DE LA ESTRUCTURA POR EVALUACIÓN",
      "when": [],
      "req": false,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 240,
      "n": "identif",
      "type": "text",
      "section": 8,
      "label": "IDENTIFICAR CUALQUIER RESTRICCIÓN DE USO EXISTENTE AL IGUAL QUE EN LA PANCARTA DE MARCACIÓN",
      "when": [],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 0
    },
    {
      "i": 242,
      "n": "not_gad",
      "type": "select_one",
      "list": "list_si_no",
      "section": 8,
      "label": "NOTIFICAR ACCIONES AL GAD",
      "when": [],
      "req": true,
      "rx": "",
      "msg": "",
      "hint": "",
      "len": 0
    },
    {
      "i": 246,
      "n": "foto",
      "type": "image",
      "section": 9,
      "label": "REGISTRO FOTOGRÁFICO",
      "when": [],
      "req": true,
      "rx": "",
      "msg": "Mínimo ingreso de 1 fotos y máximo 2",
      "hint": "Mínimo ingreso de 1 fotos y máximo 2",
      "len": 0
    },
    {
      "i": 250,
      "n": "rp_revnom",
      "type": "text",
      "section": 10,
      "label": "NOMBRES",
      "when": [],
      "req": true,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 150
    },
    {
      "i": 251,
      "n": "rp_revape",
      "type": "text",
      "section": 10,
      "label": "APELLIDOS",
      "when": [],
      "req": true,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 150
    },
    {
      "i": 252,
      "n": "rp_revint",
      "type": "text",
      "section": 10,
      "label": "INSTITUCIÓN A LA QUE PERTENECE",
      "when": [],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 150
    },
    {
      "i": 253,
      "n": "rp_revcrg",
      "type": "text",
      "section": 10,
      "label": "CARGO EN LA INSTITUCIÓN A LA QUE PERTENECE",
      "when": [],
      "req": false,
      "rx": "^[A-ZÑ0-9 ]*$",
      "msg": "Ingresar solo letras MAYÚSCULAS, no letras tildadas, ni caracteres especiales ",
      "hint": "",
      "len": 150
    },
    {
      "i": 254,
      "n": "rp_revtel",
      "type": "text",
      "section": 10,
      "label": "NÚMERO DE CONTACTO",
      "when": [],
      "req": false,
      "rx": "^[0-9]{9,10}$",
      "msg": "Colocar correctamente los 10 o 9 dígitos dependiendo si es número celular o convencional",
      "hint": "",
      "len": 10
    }
  ],
  "flags": {
    "dde_re": [
      "dde_to",
      "DDE_RE"
    ],
    "dde_co": [
      "dde_to",
      "DDE_CO"
    ],
    "dde_ssc": [
      "dde_to",
      "DDE_SSC"
    ],
    "dde_ssg": [
      "dde_to",
      "DDE_SSG"
    ],
    "dde_adp": [
      "dde_to",
      "DDE_ADP"
    ],
    "dde_sht": [
      "dde_to",
      "DDE_SHT"
    ],
    "dde_otr": [
      "dde_to",
      "DDE_OTR"
    ],
    "dde_ma": [
      "dde_mpse",
      "DDE_TO_MA"
    ],
    "dde_me": [
      "dde_mpse",
      "DDE_TO_ME"
    ],
    "dde_mop": [
      "dde_mpse",
      "DDE_TO_MO"
    ],
    "dde_ha": [
      "dde_mpse",
      "DDE_TO_HO"
    ],
    "dde_cmh": [
      "dde_mpse",
      "DDE_TO_COH"
    ],
    "dde_msre": [
      "dde_mpse",
      "DDE_TO_MAMRE"
    ],
    "dde_mcre": [
      "dde_mpse",
      "DDE_TO_MACRE"
    ],
    "dde_at": [
      "dde_mpse",
      "DDE_TO_AT"
    ],
    "dde_pr": [
      "dde_mpse",
      "DDE_TO_PR"
    ],
    "dde_mp_otr": [
      "dde_mpse",
      "DDE_TO_OTR"
    ],
    "ae_acor": [
      "ae",
      "ACORDONAR"
    ],
    "ae_apnt": [
      "ae",
      "APUNTALAR"
    ],
    "ae_cubr": [
      "ae",
      "CUBRIR_T"
    ],
    "ae_prot_pm": [
      "ae",
      "PROTEGER_PM"
    ],
    "ae_prot_da": [
      "ae",
      "PROTEGER_DA"
    ],
    "ae_ret_escom": [
      "ae",
      "RETIRO_ES"
    ],
    "ae_lib_par": [
      "ae",
      "LIBER_PAR"
    ],
    "ae_demo_tot": [
      "ae",
      "DEMOL_TOT"
    ],
    "ae_otros": [
      "ae",
      "OTROS"
    ],
    "ea_ins_elec": [
      "ea_tia",
      "INS_ELEC"
    ],
    "ea_ins_hidr": [
      "ea_tia",
      "INS_HIDR"
    ],
    "ea_ins_apot": [
      "ea_tia",
      "INS_APOT"
    ]
  },
  "events": [
    {
      "code": "INE",
      "name": "INCENDIO ESTRUCTURAL",
      "c": "INCIDENTE",
      "o": "ANTRÓPICO",
      "ref": "INE",
      "status": "Coincide código",
      "ruta": [
        "AM",
        "Ambiental",
        "IN",
        "Incendios"
      ]
    },
    {
      "code": "AVO",
      "name": "ACTIVIDAD VOLCÁNICA",
      "c": "GEOLÓGICO",
      "o": "NATURAL",
      "ref": "",
      "status": "Pendiente de homologación",
      "ruta": []
    },
    {
      "code": "ALU",
      "name": "ALUVIÓN",
      "c": "GEOLÓGICO",
      "o": "NATURAL",
      "ref": "ALU",
      "status": "Coincide código",
      "ruta": [
        "GE",
        "Geológico externo",
        "MM",
        "Movimientos en masa"
      ]
    },
    {
      "code": "DES",
      "name": "DESLIZAMIENTO",
      "c": "GEOLÓGICO",
      "o": "NATURAL",
      "ref": "DES",
      "status": "Coincide código",
      "ruta": [
        "GE",
        "Geológico externo",
        "MM",
        "Movimientos en masa"
      ]
    },
    {
      "code": "HUN",
      "name": "HUNDIMIENTO",
      "c": "GEOLÓGICO",
      "o": "NATURAL",
      "ref": "HUN",
      "status": "Coincide código",
      "ruta": [
        "GE",
        "Geológico externo",
        "MM",
        "Movimientos en masa"
      ]
    },
    {
      "code": "SIS",
      "name": "SISMO",
      "c": "GEOLÓGICO",
      "o": "NATURAL",
      "ref": "SIS",
      "status": "Coincide código",
      "ruta": [
        "GI",
        "Geológico interno",
        "SM",
        "Sismicidad"
      ]
    },
    {
      "code": "INU",
      "name": "INUNDACIÓN",
      "c": "HIDROMETEOROLÓGICO",
      "o": "NATURAL",
      "ref": "INU",
      "status": "Coincide código",
      "ruta": [
        "HI",
        "Hidrometeorológico",
        "HD",
        "Hidrológico"
      ]
    },
    {
      "code": "LIN",
      "name": "LLUVIA INTENSA",
      "c": "HIDROMETEOROLÓGICO",
      "o": "NATURAL",
      "ref": "LLI",
      "status": "Revisar cambio",
      "ruta": [
        "HI",
        "Hidrometeorológico",
        "MT",
        "Meteorológico"
      ]
    },
    {
      "code": "SOC",
      "name": "SOCAVAMIENTO",
      "c": "HIDROMETEOROLÓGICO",
      "o": "NATURAL",
      "ref": "",
      "status": "Pendiente de homologación",
      "ruta": []
    },
    {
      "code": "TSU",
      "name": "TSUNAMI",
      "c": "OCEANOGRÁFICO",
      "o": "NATURAL",
      "ref": "TSU",
      "status": "Coincide código",
      "ruta": [
        "OC",
        "Oceanográfico",
        "OC",
        "Oceanográfico"
      ]
    },
    {
      "code": "OTR",
      "name": "OTROS",
      "c": "OTROS",
      "o": "OTROS",
      "ref": "",
      "status": "Pendiente de homologación",
      "ruta": []
    }
  ],
  "sections": [
    "Encuestado",
    "Propietario",
    "Ubicación",
    "Edificación",
    "Patrimonio",
    "Daños generales",
    "Estructura e instalaciones",
    "Terreno y entorno",
    "Clasificación",
    "Fotografías",
    "Responsable"
  ]
};
