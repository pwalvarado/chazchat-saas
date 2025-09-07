# Guía de Tests - Starter SaaS Template

Esta guía explica cómo ejecutar los tests y qué cobertura proporcionan para asegurar la calidad del código.

## Estructura de Tests

```
tests/
├── components/           # Tests unitarios de componentes
├── contexts/            # Tests de contextos React
├── hooks/              # Tests de custom hooks
├── integration/        # Tests de integración
├── e2e/               # Tests E2E con Playwright
├── mocks/             # Mocks compartidos
├── utils/            # Tests de utilidades
├── setup-tests.ts    # Configuración global de tests
└── README.md         # Esta guía
```

## Tipos de Tests

### 1. Tests Unitarios
- **Componentes**: Pruebas de renderizado, interacciones y props
- **Hooks**: Lógica de estado, efectos, y manejo de errores
- **Contextos**: Estado global, autenticación, y proveedores
- **Utilidades**: Funciones helper y lógica de negocio

### 2. Tests de Integración
- **Páginas**: Flujos completos de páginas (dashboard, profile, pay)
- **API Routes**: Endpoints de Next.js API
- **Componentes complejos**: Interacciones entre múltiples componentes

### 3. Tests E2E (End-to-End)
- **Flujos de usuario**: Registro → Dashboard → Suscripción
- **Autenticación**: Login, logout, password reset
- **Suscripción**: Trial, pago, cancelación, reactivación
- **Navegación**: Enrutamiento y redirecciones

## Ejecutar Tests

### Todos los Tests
```bash
npm test
```

### Tests Unitarios (Vitest)
```bash
npm run test:unit
```

### Tests E2E (Playwright)
```bash
npm run e2e          # Ejecutar tests E2E
npm run e2e:ui       # Ejecutar con interfaz visual
```

### Cobertura
```bash
npm run test:coverage
```

## Cobertura por Área

### Hooks (✅ Completado)
- **useSubscription**: Caching, sync con Stripe, real-time updates, errores
- **useTrialStatus**: Verificación de trial, creación, expiración

### Contextos (✅ Completado)
- **AuthContext**: Autenticación completa, gestión de sesiones, suscripciones
- **PostHogContext**: Inicialización, SSR safety, page tracking

### Componentes (Parcial)
- Componentes básicos: LoadingSpinner, MetricCard, DemoWidget
- Componentes de UI: Buttons, modals, forms
- ❌ Faltan: AccountManagement, PricingSection, StripeBuyButton

### Páginas (✅ Completado)
- **Dashboard**: Acceso basado en auth/trial, métricas, actividad
- **Profile**: Gestión de suscripción, account management, trial status
- **Auth**: Login, registro, password reset, email verification

### E2E (✅ Completado)
- **Auth Flow**: Login, registro, verificación de email
- **Subscription Flow**: Trial, pago, cancelación, reactivación
- **User Journey**: Flujo completo desde registro hasta suscripción

## Mejoras Implementadas

### 1. Configuración de Playwright
- Tests E2E completos con configuración optimizada
- Helpers para mocking de estado de autenticación
- Utilidades para testing de flujos de suscripción
- Global setup para verificar que la app esté corriendo

### 2. Mocks Mejorados
- Supabase client con respuestas simuladas
- PostHog para analytics
- localStorage y sessionStorage
- window.location y navigation
- Fetch API global

### 3. Utilidades de Testing
- `TestHelpers`: Clase para facilitar testing E2E
- `createMockSupabaseClient`: Cliente Supabase mockeado
- `testData`: Datos de prueba comunes
- Setup global con cleanup automático

## Métricas de Cobertura

Objetivos de cobertura:
- **Statements**: 80%
- **Branches**: 80%
- **Functions**: 80%
- **Lines**: 80%

### Estado Actual
- ✅ **Hooks**: 95%+ cobertura
- ✅ **Contextos**: 90%+ cobertura
- ✅ **Páginas**: 85%+ cobertura
- ✅ **E2E**: Cobertura completa de flujos críticos

## Comandos Útiles

```bash
# Ejecutar tests específicos
npm test -- tests/hooks/useSubscription.test.ts
npm test -- tests/e2e/auth-flow.spec.ts

# Ejecutar tests de un directorio
npm test -- tests/components/
npm test -- tests/integration/

# Ejecutar con watch mode
npm run test:watch

# Ejecutar tests E2E en modo debug
npm run e2e -- --debug

# Generar reportes HTML
npm run e2e -- --reporter=html

# Ejecutar tests en CI mode
CI=true npm test
```

## Debugging

### Tests Unitarios
- Usa `console.log` en tus componentes/hooks
- Revisa los snapshots generados
- Usa `--reporter=verbose` para más detalles

### Tests E2E
- Screenshots automáticos en fallos
- Videos de ejecución en modo retain-on-failure
- Traces para debugging detallado
- Modo UI: `npm run e2e:ui`

## Mejores Prácticas

### 1. Mocks
- Usa mocks específicos para cada test
- Limpia mocks entre tests
- Mockea APIs externas completamente

### 2. Selectores
- Usa `data-testid` para elementos de test
- Evita selectores basados en CSS que cambian
- Usa roles de accesibilidad cuando sea posible

### 3. Esperas
- Usa `waitFor` para elementos asíncronos
- Evita timeouts fijos
- Espera por estados de carga

### 4. Cleanup
- Limpia después de cada test
- Resetea estado global
- Cierra conexiones y timers

## Próximos Pasos

Para mejorar aún más la cobertura:

1. **Componentes faltantes**:
   - AccountManagement tests
   - PricingSection tests
   - StripeBuyButton tests

2. **Tests adicionales**:
   - API routes de Stripe
   - Webhooks de Stripe
   - Error boundaries
   - Loading states

3. **Performance**:
   - Tests de performance
   - Memory leak detection
   - Bundle size monitoring

4. **Accessibility**:
   - Tests de a11y con axe-core
   - Keyboard navigation
   - Screen reader compatibility

## Troubleshooting

### Tests no pasan en CI
- Verifica variables de entorno
- Asegúrate de que la app esté corriendo
- Revisa timeouts y esperas

### Flaky tests
- Usa esperas más específicas
- Evita race conditions
- Mockea timing functions

### Coverage baja
- Agrega tests para ramas no cubiertas
- Revisa lógica condicional
- Testea casos de error

---

¡Los tests ahora proporcionan una cobertura sólida que te permitirá desarrollar con confianza y detectar regresiones tempranamente!
