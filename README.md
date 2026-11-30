# Collaborative Document Editor — Frontend

Frontend application for a collaborative document editor built with **Next.js, React, TypeScript, Tailwind CSS, and Tiptap**.

The application provides authentication screens, a document dashboard, rich-text editing, document import, and role-aware sharing/invitation experiences.

## Features

- User registration and login.
- JWT-backed authenticated API requests.
- Dashboard listing documents owned by the current user or shared with them.
- Search/filter documents on the dashboard.
- Create, open, edit, and delete documents.
- Rich-text editing powered by Tiptap.
- Formatting controls for headings, bold, italic, underline, lists, and tables.
- Import PDF, DOCX, and TXT documents through the backend upload API.
- Share a document with a registered user by email.
- Choose Editor or Viewer access when inviting.
- View, accept, and decline incoming invitations.
- Role-aware document experience:
  - Admin/Owner can edit and manage sharing.
  - Editor can edit document content.
  - Viewer gets a read-only document view.
- Responsive UI using Tailwind CSS and shadcn/ui components.

## Tech stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Tiptap (`@tiptap/react` and configured extensions)
- shadcn/ui components
- Lucide React icons

## Project structure

The application uses the **root-level `app/` directory** for Next.js routes (not `src/app/`).

```text
frontend/
├── app/
│   ├── page.tsx
│   ├── login/
│   ├── register/
│   ├── create/
│   └── documents/
│       └── [id]/
├── src/
│   ├── components/
│   ├── lib/
│   │   └── tiptap-extensions.ts
│   ├── services/
│   │   └── document.service.ts
│   └── types/
├── public/
├── package.json
└── .env.local
```

Route and component filenames may differ in the final repository. Keep the root-level `app/` convention used by this project.

## Requirements

- Node.js (the project was developed with Node.js 22).
- npm.
- The backend API running locally or deployed to a reachable URL.

## Environment variables

Create `.env.local` in the frontend project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Set this to the deployed backend API base URL when deploying. Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser and must never contain secrets.

## Installation and running

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

Use the scripts defined in `package.json` if their names differ. The production build/start commands depend on the repository's configured scripts.

## Application routes

| Route | Purpose |
|---|---|
| `/` | Dashboard |
| `/login` | Sign in |
| `/register` | Create an account |
| `/create` | Create a new document |
| `/documents/:id` | Open a document |

The dashboard redirects unauthenticated users to `/login`. The document page loads the selected document through the backend API.

## Authentication and API service

The frontend API service uses the configured `NEXT_PUBLIC_API_URL` and sends the stored JWT as a bearer token for protected API requests.

The login/register flow stores the authentication state used by the application. On logout, the frontend clears the locally stored authentication data and redirects to the login page.

Do not hardcode credentials or commit local environment files.

## Document editing

The document editor uses Tiptap with the shared extension configuration in `src/lib/tiptap-extensions.ts`.

The editor supports the formatting features configured in the application, including:

- Bold, italic, and underline
- Heading levels
- Bullet and ordered lists
- Tables

Creating a document opens `/create`. Saving creates the document through the backend and the application can then navigate to the saved document. Existing documents are opened using `/documents/:id` and updated through the document update API.

## Read-only behavior

The document API response should provide the current user's `accessRole`:

- `admin`
- `editor`
- `viewer`

The editor should be initialized with editing disabled for viewers:

```tsx
const isReadOnly = document.accessRole === "viewer";

const editor = useEditor({
  extensions: editorExtensions,
  content: document.content,
  editable: !isReadOnly,
  immediatelyRender: false,
});
```

For Viewer access:

- Disable Tiptap editing.
- Make the title input read-only.
- Hide formatting controls.
- Hide or disable the Save action.
- Show a clear read-only/viewing indicator.

For Admin and Editor access, keep editing enabled. The backend remains the source of truth for authorization; hiding controls in the UI is not a security boundary.

If the access role can change while the editor is mounted, update Tiptap's editable state when the role changes (for example, with `editor.setEditable(!isReadOnly)`).

## Sharing and invitations

### Sending an invitation

The document owner/Admin can open the document's sharing controls, enter the email address of a registered user, and select:

- Editor
- Viewer

The frontend sends the invitation request to the backend. It should display validation/API errors, such as an unregistered email or an already pending invitation.

### Receiving an invitation

The dashboard provides an invitations entry point (for example, a bell/inbox control) and displays pending invitations. Each invitation shows relevant information such as:

- Document title
- Inviter
- Requested role

The invitee can accept or decline. After acceptance, refresh the dashboard document list so the newly shared document appears. After declining, remove the invitation from the pending list.

## Document import

The dashboard upload control sends the selected file as `multipart/form-data` using the field name `file`.

Supported file types are PDF, DOCX, and TXT, subject to backend validation and the configured upload size limit. The frontend should show upload progress/loading state and surface errors returned by the API.

When using `FormData`, do not manually set the `Content-Type` header; the browser must add the multipart boundary.

## API operations used by the frontend

The frontend service layer integrates with these backend operations:

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/auth/register` | Register |
| `POST` | `/auth/login` | Login |
| `POST` | `/documents` | Create document |
| `GET` | `/documents` | List accessible documents |
| `GET` | `/documents/:id` | Get document |
| `PUT` | `/documents/:id` | Update document |
| `DELETE` | `/documents/:id` | Delete document |
| `POST` | `/documents/upload` | Import document |
| `POST` | `/documents/:id/invitations` | Invite a user |
| `GET` | `/documents/:id/members` | Get members |
| `PATCH` | `/documents/:id/members/:userId` | Update member role |
| `DELETE` | `/documents/:id/members/:userId` | Remove member |
| `GET` | `/invitations` | Get incoming invitations |
| `POST` | `/invitations/:id/accept` | Accept invitation |
| `POST` | `/invitations/:id/decline` | Decline invitation |

Authentication route names should be checked against the backend's final auth router.

## UI and authorization expectations

| Capability | Admin/Owner | Editor | Viewer |
|---|:---:|:---:|:---:|
| View document | Yes | Yes | Yes |
| Edit title/content | Yes | Yes | No |
| Save changes | Yes | Yes | No |
| Share/invite users | Yes | No | No |
| Manage members/roles | Yes | No | No |
| Delete document | Yes | No | No |

The frontend should use the `accessRole` returned by the backend rather than guessing permissions from the current route or local UI state.

## Development notes

- Keep page routes under root-level `app/`.
- Keep API calls in the service layer rather than scattering fetch logic across components.
- Use shared Tiptap extensions for create and edit pages to keep editor behavior consistent.
- Handle loading, empty, and error states for dashboard, document, and invitation views.
- Refresh document/invitation data after actions that change access or membership.
- Never rely on frontend-only checks to protect data; backend authorization must enforce every restricted operation.

## Notes

This README summarizes the frontend behavior and integration established during implementation. Verify the final route names, auth endpoints, service response types, and npm scripts against the checked-in source before publishing the repository.
