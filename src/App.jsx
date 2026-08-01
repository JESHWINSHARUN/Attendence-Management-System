import React, { useEffect } from 'react';
import AppRouter from './router/AppRouter';
import { useAuthStore } from './store/authStore';
import Loader from './components/common/Loader';

function App() {
    const { initialize, loading } = useAuthStore();

    useEffect(() => {
        initialize();
    }, []);

    if (loading) {
        return <Loader text="Initializing..." />;
    }

    return <AppRouter />;
}

export default App;
