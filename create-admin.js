import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://xrinrrryfkddcgongjyi.supabase.co';
// Corrected key: includes the header part
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhyaW5ycnJ5ZmtkZGNnb25nanlpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MTU2ODIyMywiZXhwIjoyMDg3MTQ0MjIzfQ.A0vhQgHnd_noHc2dCy5DcwUtucNjtyt-992hZ5RSkD8';

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

async function setupAdmin() {
    const email = 'admin@attendance.com';
    const password = 'AdminPassword123!';
    const name = 'Jeshwin Admin';

    console.log('--- Starting Admin Account Force-Setup ---');

    // 1. Create User via Admin API (bypasses email confirmation)
    const { data: userData, error: userError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name }
    });

    let userId;

    if (userError) {
        if (userError.message.includes('already registered')) {
            console.log('Admin user already exists in Auth. Finding ID...');
            const { data: listData, error: listError } = await supabase.auth.admin.listUsers();
            if (listError) throw listError;
            const existingUser = listData.users.find(u => u.email === email);
            userId = existingUser.id;

            console.log('Resetting password for existing user...');
            await supabase.auth.admin.updateUserById(userId, { password });
        } else {
            throw userError;
        }
    } else {
        userId = userData.user.id;
        console.log('New Auth User Created:', userId);
    }

    // 2. Link to Profile
    console.log('Ensuring profile entry exists for ID:', userId);
    const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
            id: userId,
            role: 'admin',
            name: name,
            email: email
        }, { onConflict: 'id' });

    if (profileError) throw profileError;

    console.log('\n--- SUCCESS ---');
    console.log('You can now log in with these credentials:');
    console.log('Email:', email);
    console.log('Password:', password);
    console.log('----------------\n');
}

setupAdmin().catch(err => {
    console.error('\n!!! SETUP FAILED !!!');
    console.error(err.message);
    process.exit(1);
});
