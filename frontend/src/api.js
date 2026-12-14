export default async function api(path, options = {}) {
    const response = await fetch('http://localhost:8000' + path, {
        ...options,
        credentials: 'include'
    })
    if (response.status === 401 && path !== '/login') {
        localStorage.removeItem('user')
        window.location.replace('/login')
    }
    return response
}
