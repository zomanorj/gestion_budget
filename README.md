# BudgetPilot V1

Application web complète de gestion financière personnelle avec backend Django REST Framework et frontend React Bootstrap.

## Stack

- Backend: Django 4.2 + DRF
- Frontend: React 18 + React Bootstrap
- Base de données: PostgreSQL
- Graphiques: Chart.js
- Icônes: React Icons `io5`

## Fonctionnalités

- Authentification par token: inscription, connexion, déconnexion, profil courant
- Dashboard avec solde total, revenus/dépenses mensuels et graphique camembert
- CRUD transactions avec filtres par date/catégorie, tri et pagination
- CRUD catégories de revenus/dépenses
- CRUD budgets mensuels par catégorie de dépense
- Statistiques mensuelles avec vue annuelle et suivi des budgets
- UI responsive Bootstrap avec validations, états de chargement et confirmations de suppression

## Lancement

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Configurer PostgreSQL avec les variables de `.env.example`.

### 2. Frontend

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

Le frontend attend l'API sur `http://localhost:8000/api`.

## API principale

- `POST /api/auth/signup/`
- `POST /api/auth/login/`
- `POST /api/auth/logout/`
- `GET /api/auth/me/`
- `GET|POST /api/categories/`
- `GET|POST /api/transactions/`
- `GET|POST /api/budgets/`
- `GET /api/dashboard/`
- `GET /api/statistics/?month=YYYY-MM`

## Structure

```text
backend/
  config/
  finance/
frontend/
  src/
    components/
    context/
    hooks/
    pages/
    services/
```
