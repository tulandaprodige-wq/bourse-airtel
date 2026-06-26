const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const multer = require('multer');
require('dotenv').config({ path: __dirname + '/.env' });

const app = express();

// --- SÉCURITÉ CORS FAITE À LA MAIN (Pas besoin d'installer de module !) ---
app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*'); // Permet à l'equipe Front-end de s'y connecter
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    // Gestion du Preflight (vérification de sécurité automatique des navigateurs)
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

app.use(express.json());

// Initialisation sécurisée de Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error("ERREUR CRITIQUE : Les clés Supabase ne sont pas détectées dans le fichier .env !");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const upload = multer({ storage: multer.memoryStorage() });

// Route API pour recevoir une candidature complète (Formulaire + 2 Fichiers)
app.post('/api/candidatures', upload.fields([
    { name: 'photo_passeport', maxCount: 1 },
    { name: 'attestation', maxCount: 1 }
]), async (req, res) => {
    try {
        const { nom, postnom, prenom, email, date_naissance, pourcentage_etat } = req.body;
        
        if (!req.files || !req.files['photo_passeport'] || !req.files['attestation']) {
            return res.status(400).json({ error: "Documents manquants (Photo passeport et Attestation requis)." });
        }

        const photoFile = req.files['photo_passeport'][0];
        const docFile = req.files['attestation'][0];

        const uniquePrefix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const photoName = `${uniquePrefix}-${photoFile.originalname}`;
        const docName = `${uniquePrefix}-${docFile.originalname}`;

        // Upload de la photo passeport
        const { data: photoData, error: photoError } = await supabase.storage
            .from('photos')
            .upload(photoName, photoFile.buffer, { contentType: photoFile.mimetype });

        if (photoError) throw photoError;

        // Upload de l'attestation PDF
        const { data: docData, error: docError } = await supabase.storage
            .from('document')
            .upload(docName, docFile.buffer, { contentType: docFile.mimetype });

        if (docError) throw docError;

        const photoUrl = supabase.storage.from('photos').getPublicUrl(photoName).data.publicUrl;
        const docUrl = supabase.storage.from('document').getPublicUrl(docName).data.publicUrl;

        // Insertion dans la table PostgreSQL 'candidats'
        const { data: candidat, error: dbError } = await supabase
            .from('candidats')
            .insert([{ 
                nom, 
                postnom, 
                prenom, 
                email, 
                date_naissance, 
                pourcentage_etat,
                decision_jury: `Photo: ${photoUrl} | Doc: ${docUrl}` 
            }])
            .select();

        if (dbError) throw dbError;

        return res.status(201).json({ 
            success: true,
            message: 'Candidature et documents enregistrés avec succès !', 
            candidat 
        });

    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Serveur Backend USCITEC en ligne sur le port ${PORT}`));