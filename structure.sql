-- 1. Table des Candidats (Anciens ou nouveaux diplômés de moins de 25 ans)
CREATE TABLE candidats (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    postnom VARCHAR(100),
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    date_naissance DATE NOT NULL,
    pourcentage_etat DECIMAL(4,2) NOT NULL, -- Ex: 72.50 %
    statut_candidature VARCHAR(50) DEFAULT 'En cours', -- 'En cours', 'Accepté', 'Refusé'
    note_concours DECIMAL(4,2) DEFAULT NULL, -- Note obtenue au concours de l'USCITEC
    decision_jury TEXT, -- Message ou motif de l'admin
    date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Table des Offres de Bourses
CREATE TABLE bourses (
    id SERIAL PRIMARY KEY,
    nom_bourse VARCHAR(150) NOT NULL, -- Ex: Bourse Airtel Excellence
    description TEXT,
    critere_pourcentage DECIMAL(4,2) NOT NULL -- Pourcentage minimum requis aux examens d'État
);

-- 3. Table de liaison pour les Candidatures aux bourses
CREATE TABLE candidatures (
    id SERIAL PRIMARY KEY,
    candidat_id INT REFERENCES candidats(id) ON DELETE CASCADE,
    bourse_id INT REFERENCES bourses(id) ON DELETE CASCADE,
    date_depot TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Table des Documents justificatifs (Attestations, bulletins 4e à 6e)
CREATE TABLE documents_candidats (
    id SERIAL PRIMARY KEY,
    candidat_id INT REFERENCES candidats(id) ON DELETE CASCADE,
    type_document VARCHAR(100) NOT NULL, -- 'Attestation de réussite', 'Bulletin 6ème', etc.
    url_fichier TEXT NOT NULL -- Lien sécurisé vers Supabase Storage
);

-- 5. Table des Réclamations (Bouton recours après les résultats du concours)
CREATE TABLE recours (
    id SERIAL PRIMARY KEY,
    candidat_id INT REFERENCES candidats(id) ON DELETE CASCADE,
    message_candidat TEXT NOT NULL,
    reponse_admin TEXT DEFAULT NULL,
    statut_recours VARCHAR(50) DEFAULT 'En attente', -- 'En attente', 'Traité'
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Table des Administrateurs (Le Jury de l'USCITEC)
CREATE TABLE administrateurs (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) DEFAULT 'Jury'
);