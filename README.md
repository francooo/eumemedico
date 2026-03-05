# Eu Me Medico 💊

Aplicativo mobile para organização e controle de medicamentos pessoais.

## Tecnologias

- React Native + Expo (managed workflow)
- React Navigation (Stack + Bottom Tabs)
- AsyncStorage (armazenamento local offline)
- Expo Notifications (lembretes)
- Expo Vector Icons
- Neon PostgreSQL (banco de dados remoto via HTTP)

## Telas Implementadas

| Tela | Arquivo | Descrição |
|------|---------|-----------|
| Welcome Gate | `WelcomeScreen.js` | Login com email ou Google |
| Dashboard | `DashboardScreen.js` | Painel principal com próxima dose |
| Armário | `MedicineCabinetScreen.js` | Lista de medicamentos |
| Adicionar Med. | `AddMedicationScreen.js` | Cadastro de medicamento |
| Registrar Dose | `DoseLoggerScreen.js` | Log de dose com stepper |
| Verificar Peso | `WeightCheckScreen.js` | Modal de peso |
| Histórico | `HistoryScreen.js` | Histórico agrupado por data |
| Insight | `MedicationInsightScreen.js` | Resumo IA + dose segura |

## Como Rodar

```bash
cd eu-me-medico
npm start
```

Escaneie o QR Code com o **Expo Go** no seu smartphone.

## Banco de Dados

Conectado ao Neon PostgreSQL (via REST API HTTP):
```
postgresql://neondb_owner:npg_lkjCtS59hAOL@ep-steep-surf-aigk4s8o-pooler.c-4.us-east-1.aws.neon.tech/neondb
```

O app também funciona offline com AsyncStorage como fallback.

## Estrutura do Projeto

```
eu-me-medico/
├── App.js
├── babel.config.js
├── app.json
└── src/
    ├── components/
    │   └── AppNavigator.js
    ├── constants/
    │   └── theme.js
    ├── screens/
    │   ├── WelcomeScreen.js
    │   ├── DashboardScreen.js
    │   ├── MedicineCabinetScreen.js
    │   ├── AddMedicationScreen.js
    │   ├── DoseLoggerScreen.js
    │   ├── HistoryScreen.js
    │   ├── WeightCheckScreen.js
    │   └── MedicationInsightScreen.js
    └── services/
        ├── database.js
        └── localStorage.js
```
