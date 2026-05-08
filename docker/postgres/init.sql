-- Habilitar extensión para RAG
CREATE EXTENSION IF NOT EXISTS vector;

-- Gestión de Usuarios
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    avatar_url TEXT,
    default_language VARCHAR(5) DEFAULT 'es',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Preferencias de Roles SCRUM
CREATE TABLE scrum_role_preferences (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    role_type VARCHAR(50) NOT NULL, -- product_owner, scrum_master, etc.
    specialization VARCHAR(100),
    is_primary BOOLEAN DEFAULT false
);

-- Bóveda de API Keys (Encriptadas)
CREATE TABLE api_key_vault (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    provider VARCHAR(50) NOT NULL, -- openai, deepseek, etc.
    encrypted_value TEXT NOT NULL,
    public_alias VARCHAR(100),
    is_shared BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Suscripciones y Créditos
CREATE TABLE subscriptions (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE UNIQUE,
    plan VARCHAR(20) DEFAULT 'free',
    credits_remaining DECIMAL(10,2) DEFAULT 0.0,
    current_period_end DATE
);

-- Configuración Polimórfica (UI/AI Settings)
CREATE TABLE settings (
    id SERIAL PRIMARY KEY,
    type VARCHAR(30) NOT NULL, -- general, project, user
    scope_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    config JSONB NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Embeddings para RAG (Vector Search)
CREATE TABLE project_embeddings (
    id SERIAL PRIMARY KEY,
    project_id VARCHAR(50) NOT NULL, -- Referencia a MongoDB ID
    content TEXT NOT NULL,
    metadata JSONB,
    embedding vector(1536), -- text-embedding-3-small
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
