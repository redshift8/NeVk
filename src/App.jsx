import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  Camera, Check, ChevronRight, Heart, Home, ImagePlus, LogOut, MessageCircle,
  MoreHorizontal, Search, Send, Settings2, Trash2, UserRound, UserRoundPlus,
  Users, X,
} from 'lucide-react';
import {
  Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate, useParams,
} from 'react-router-dom';
import api, { getErrorMessage } from './api.js';

const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

function Avatar({ user, size = 'normal', className = '' }) {
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase() || 'N';
  return (
    <span className={`avatar avatar-${size} ${className}`}>
      {user?.avatarUrl ? <img src={user.avatarUrl} alt="" /> : initials}
    </span>
  );
}

function ErrorNotice({ children }) {
  return children ? <div className="notice notice-error" role="alert">{children}</div> : null;
}

function Loading({ label = 'Загрузка…' }) {
  return <div className="loading">{label}</div>;
}

function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const [values, setValues] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { data } = await api.post(`/auth/${isRegister ? 'register' : 'login'}`, values);
      signIn(data);
      navigate('/feed', { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  function change(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  return (
    <main className="auth-page">
      <div className="auth-brand">
        <div className="brand-mark brand-mark-large">N</div>
        <h1>NeVK</h1>
        <p>Делитесь моментами. Будьте на связи.</p>
      </div>
      <form className="auth-card" onSubmit={submit}>
        <h2>{isRegister ? 'Регистрация' : 'С возвращением!'}</h2>
        <p className="muted">{isRegister ? 'Создайте новый аккаунт' : 'Войдите, чтобы продолжить'}</p>
        {isRegister && (
          <div className="form-grid">
            <label>Имя<input name="firstName" autoComplete="given-name" value={values.firstName} onChange={change} maxLength="80" required /></label>
            <label>Фамилия<input name="lastName" autoComplete="family-name" value={values.lastName} onChange={change} maxLength="80" required /></label>
          </div>
        )}
        <label>Электронная почта<input name="email" type="email" autoComplete="email" value={values.email} onChange={change} maxLength="254" required /></label>
        <label>Пароль<input name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={values.password} onChange={change} minLength={isRegister ? 8 : undefined} required /></label>
        <ErrorNotice>{error}</ErrorNotice>
        <button className="button button-primary button-wide" disabled={busy}>
          {busy ? 'Подождите…' : isRegister ? 'Зарегистрироваться' : 'Войти'}
        </button>
        <p className="auth-switch">
          {isRegister ? 'Уже есть аккаунт?' : 'Впервые на NeVK?'}{' '}
          <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Войти' : 'Создать аккаунт'}</Link>
        </p>
      </form>
      <span className="auth-footnote">Становимся ближе каждый день.</span>
    </main>
  );
}

function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

function Header() {
  const { user, signOut } = useAuth();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => setQuery(''), [location.pathname]);

  function submit(event) {
    event.preventDefault();
    const term = query.trim();
    if (term) navigate(`/search?q=${encodeURIComponent(term)}`);
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="brand" to="/feed"><span className="brand-mark">N</span><span>NeVK</span></Link>
        <form className="header-search" onSubmit={submit}>
          <Search size={18} />
          <input aria-label="Поиск людей" placeholder="Поиск людей" value={query} onChange={(event) => setQuery(event.target.value)} />
        </form>
        <div className="header-user">
          <Link className="header-profile" to="/profile"><Avatar user={user} size="small" /><span>{user?.firstName}</span></Link>
          <button className="icon-button logout-button" title="Выйти" onClick={signOut}><LogOut size={19} /></button>
        </div>
      </div>
    </header>
  );
}

const navigation = [
  { to: '/feed', label: 'Новости', icon: Home },
  { to: '/profile', label: 'Моя страница', icon: UserRound },
  { to: '/friends', label: 'Друзья', icon: Users },
  { to: '/search', label: 'Поиск людей', icon: Search },
];

function Sidebar() {
  const { user } = useAuth();
  return (
    <aside className="sidebar">
      <nav className="side-nav">
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon size={19} strokeWidth={2} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-profile">
        <Avatar user={user} size="small" />
        <div><strong>{user?.firstName} {user?.lastName}</strong><span>Моя страница</span></div>
        <Link to="/profile" aria-label="Открыть профиль"><ChevronRight size={17} /></Link>
      </div>
      <p className="sidebar-copyright">NeVK · ваши моменты</p>
    </aside>
  );
}

function AsideCard() {
  return (
    <aside className="right-aside">
      <div className="panel aside-panel">
        <h3>Ваше сообщество</h3>
        <p className="muted">Находите знакомых, делитесь фотографиями и общайтесь.</p>
        <Link className="aside-link" to="/friends"><Users size={17} /> Найти друзей <ChevronRight size={16} /></Link>
        <Link className="aside-link" to="/search"><Search size={17} /> Поиск людей <ChevronRight size={16} /></Link>
        <div className="aside-divider" />
        <span className="eyebrow">Место для ваших историй</span>
        <p className="muted aside-note">Публикации и профиль всегда под рукой.</p>
      </div>
    </aside>
  );
}

function AppShell() {
  return (
    <div className="app">
      <Header />
      <div className="app-layout">
        <Sidebar />
        <main className="main-content"><Outlet /></main>
        <AsideCard />
      </div>
      <MobileNav />
    </div>
  );
}

function MobileNav() {
  return (
    <nav className="mobile-nav">
      {navigation.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} aria-label={label} className={({ isActive }) => isActive ? 'active' : ''}>
          <Icon size={21} /><span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function PageHeading({ title, subtitle, action }) {
  return <div className="page-heading"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action}</div>;
}

function Composer({ onCreated }) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function selectImage(event) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) {
      setError('Выберите изображение JPG, PNG или WebP.');
      event.target.value = '';
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError('Размер изображения не должен превышать 5 МБ.');
      event.target.value = '';
      return;
    }
    setError('');
    setImage(selected);
    setPreview(URL.createObjectURL(selected));
  }

  async function submit(event) {
    event.preventDefault();
    if (!content.trim() && !image) {
      setError('Добавьте текст или фотографию.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      const form = new FormData();
      form.append('content', content);
      if (image) form.append('image', image);
      const { data } = await api.post('/posts', form);
      onCreated(data);
      setContent('');
      setImage(null);
      setPreview('');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel composer" onSubmit={submit}>
      <div className="composer-heading">
        <Avatar user={user} />
        <div><strong>Новая публикация</strong><span>{user?.firstName} {user?.lastName}</span></div>
      </div>
      <textarea aria-label="Текст публикации" placeholder="Что у вас нового?" value={content} maxLength={5000} onChange={(event) => setContent(event.target.value)} />
      {preview && <div className="image-preview"><img src={preview} alt="Предварительный просмотр фотографии" /><button type="button" className="preview-remove" onClick={() => { setImage(null); setPreview(''); }} aria-label="Убрать фото"><X size={17} /></button></div>}
      <ErrorNotice>{error}</ErrorNotice>
      <div className="composer-footer">
        <label className="button button-soft upload-button"><ImagePlus size={17} /> Добавить фото<input type="file" accept="image/jpeg,image/png,image/webp" onChange={selectImage} /></label>
        <span className="character-count">{content.length}/5000</span>
        <button className="button button-primary" disabled={busy}>{busy ? 'Публикация…' : 'Опубликовать'}<Send size={16} /></button>
      </div>
    </form>
  );
}

function PostCard({ post, onChange }) {
  const [comments, setComments] = useState([]);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { user } = useAuth();

  async function toggleComments() {
    const next = !commentsOpen;
    setCommentsOpen(next);
    setError('');
    if (next && comments.length === 0 && post.commentCount > 0) {
      try {
        const { data } = await api.get(`/posts/${post.id}/comments`);
        setComments(data);
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      }
    }
  }

  async function submitComment(event) {
    event.preventDefault();
    if (!commentText.trim()) return;
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post(`/posts/${post.id}/comments`, { content: commentText });
      setComments((current) => [...current, data]);
      setCommentText('');
      onChange({ ...post, commentCount: post.commentCount + 1 });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function toggleLike() {
    try {
      const { data } = await api.put(`/posts/${post.id}/like`);
      onChange(data);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function deletePost() {
    if (!window.confirm('Удалить публикацию? Это действие нельзя отменить.')) return;
    try {
      await api.delete(`/posts/${post.id}`);
      onChange(null);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function deleteComment(commentId) {
    try {
      await api.delete(`/comments/${commentId}`);
      setComments((current) => current.filter((comment) => comment.id !== commentId));
      onChange({ ...post, commentCount: Math.max(0, post.commentCount - 1) });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  const date = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(post.createdAt));
  return (
    <article className="panel post-card">
      <div className="post-header">
        <Link to={`/users/${post.authorId}`} className="post-author">
          <Avatar user={{ firstName: post.authorName.split(' ')[0], lastName: post.authorName.split(' ').slice(1).join(' '), avatarUrl: post.authorAvatarUrl }} />
          <span><strong>{post.authorName}</strong><time>{date}</time></span>
        </Link>
        {post.owned && <button className="icon-button post-delete" title="Удалить публикацию" onClick={deletePost}><Trash2 size={17} /></button>}
      </div>
      {post.content && <p className="post-content">{post.content}</p>}
      {post.imageUrl && <img className="post-image" src={post.imageUrl} alt={`Фотография от ${post.authorName}`} />}
      <div className="post-actions">
        <button className={`post-action ${post.liked ? 'liked' : ''}`} onClick={toggleLike}><Heart size={19} fill={post.liked ? 'currentColor' : 'none'} /> <span>{post.likeCount}</span><span className="action-word">Нравится</span></button>
        <button className="post-action" onClick={toggleComments}><MessageCircle size={19} /><span>{post.commentCount}</span><span className="action-word">Комментировать</span></button>
      </div>
      {commentsOpen && (
        <section className="comments-section">
          {comments.map((comment) => (
            <div className="comment-row" key={comment.id}>
              <Avatar user={{ firstName: comment.authorName.split(' ')[0], lastName: comment.authorName.split(' ').slice(1).join(' '), avatarUrl: comment.authorAvatarUrl }} size="small" />
              <div className="comment-bubble"><Link to={`/users/${comment.authorId}`}><strong>{comment.authorName}</strong></Link><p>{comment.content}</p><time>{new Intl.DateTimeFormat('ru-RU', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(comment.createdAt))}</time></div>
              {comment.owned && <button className="icon-button comment-delete" title="Удалить комментарий" onClick={() => deleteComment(comment.id)}><X size={15} /></button>}
            </div>
          ))}
          {comments.length === 0 && <p className="empty-comments">Оставьте первый комментарий.</p>}
          <form className="comment-form" onSubmit={submitComment}>
            <Avatar user={user} size="small" />
            <input aria-label="Написать комментарий" placeholder="Написать комментарий…" maxLength={1000} value={commentText} onChange={(event) => setCommentText(event.target.value)} />
            <button className="icon-button send-comment" aria-label="Отправить комментарий" disabled={busy || !commentText.trim()}><Send size={17} /></button>
          </form>
        </section>
      )}
      <ErrorNotice>{error}</ErrorNotice>
    </article>
  );
}

function PostFeed({ userId }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api.get('/posts', { params: userId ? { userId } : {} })
      .then(({ data }) => { if (active) setPosts(data); })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [userId, refresh]);

  function updatePost(postId, updated) {
    if (updated === null) setPosts((current) => current.filter((post) => post.id !== postId));
    else setPosts((current) => current.map((post) => post.id === postId ? updated : post));
  }

  return (
    <section className="feed-section">
      <div className="section-title-row"><h2>{userId ? 'Публикации' : 'Лента новостей'}</h2><button className="text-button" onClick={() => setRefresh((value) => value + 1)}>Обновить</button></div>
      {loading ? <Loading label="Загружаем публикации…" /> : error ? <ErrorNotice>{error}</ErrorNotice> : posts.length === 0 ? (
        <div className="panel empty-state"><div className="empty-icon"><ImagePlus size={25} /></div><h3>Публикаций пока нет</h3><p className="muted">{userId ? 'Пользователь пока ничего не публиковал.' : 'Поделитесь новостью с сообществом.'}</p></div>
      ) : posts.map((post) => <PostCard key={post.id} post={post} onChange={(updated) => updatePost(post.id, updated)} />)}
    </section>
  );
}

function FeedPage() {
  const [refresh, setRefresh] = useState(0);
  return (
    <>
      <PageHeading title="Новости" subtitle="Публикации и новости вашего сообщества." action={<button className="icon-button refresh-icon" title="Обновить ленту" onClick={() => setRefresh((value) => value + 1)}><MoreHorizontal size={20} /></button>} />
      <Composer onCreated={() => setRefresh((value) => value + 1)} />
      <PostFeed key={refresh} />
    </>
  );
}

function ProfilePage({ own = false }) {
  const { userId } = useParams();
  const { user: currentUser, updateUser } = useAuth();
  const targetId = own ? currentUser?.id : Number(userId);
  const [profile, setProfile] = useState(own ? currentUser : null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', city: '', bio: '', birthDate: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (own) {
      setProfile(currentUser);
      if (currentUser) setForm(profileToForm(currentUser));
      return;
    }
    let active = true;
    setProfile(null);
    api.get(`/users/${userId}`).then(({ data }) => { if (active) setProfile(data); })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); });
    return () => { active = false; };
  }, [own, userId, currentUser]);

  async function submitProfile(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      const { data } = await api.put('/users/me', { ...form, birthDate: form.birthDate || null });
      setProfile(data);
      updateUser(data);
      setEditing(false);
      setSuccess('Профиль обновлён.');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  async function uploadAvatar(event) {
    const image = event.target.files?.[0];
    event.target.value = '';
    if (!image) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(image.type) || image.size > 5 * 1024 * 1024) {
      setError('Выберите изображение JPG, PNG или WebP размером до 5 МБ.');
      return;
    }
    const body = new FormData();
    body.append('image', image);
    setError('');
    try {
      const { data } = await api.post('/users/me/avatar', body);
      setProfile(data);
      updateUser(data);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  if (!profile && !error) return <Loading label="Загрузка профиля…" />;
  if (!profile) return <ErrorNotice>{error}</ErrorNotice>;
  const fullName = `${profile.firstName} ${profile.lastName}`;

  return (
    <>
      <section className="panel profile-card">
        <div className="profile-cover" />
        <div className="profile-identity">
          <Avatar user={profile} size="profile" />
          <div className="profile-title"><h1>{fullName}</h1><p>{own ? 'Моя страница' : 'Пользователь NeVK'}</p></div>
          {own && !editing && <button className="button button-soft profile-edit-button" onClick={() => { setForm(profileToForm(profile)); setEditing(true); }}><Settings2 size={17} /> Редактировать</button>}
        </div>
        <div className="profile-details">
          {own && <div className="avatar-edit-row">
            <div><strong>Фотография профиля</strong><span>JPG, PNG или WebP · до 5 МБ</span></div>
            <label className="button button-soft"><Camera size={17} /> Изменить фото<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadAvatar} /></label>
          </div>}
          {editing ? (
            <form className="profile-form" onSubmit={submitProfile}>
              <div className="form-grid">
                <label>Имя<input value={form.firstName} maxLength={80} onChange={(event) => setForm({ ...form, firstName: event.target.value })} required /></label>
                <label>Фамилия<input value={form.lastName} maxLength={80} onChange={(event) => setForm({ ...form, lastName: event.target.value })} required /></label>
              </div>
              <label>Город<input value={form.city} maxLength={120} placeholder="Где вы живёте?" onChange={(event) => setForm({ ...form, city: event.target.value })} /></label>
              <label>О себе<textarea value={form.bio} maxLength={1000} placeholder="Расскажите немного о себе…" onChange={(event) => setForm({ ...form, bio: event.target.value })} /></label>
              <label>Дата рождения<input type="date" value={form.birthDate} onChange={(event) => setForm({ ...form, birthDate: event.target.value })} /></label>
              <ErrorNotice>{error}</ErrorNotice>
              <div className="form-actions"><button type="button" className="button button-plain" onClick={() => setEditing(false)}>Отмена</button><button className="button button-primary" disabled={busy}>{busy ? 'Сохранение…' : 'Сохранить'}<Check size={17} /></button></div>
            </form>
          ) : (
            <div className="profile-info">
              <h2>О пользователе</h2>
              <InfoRow label="Город" value={profile.city} />
              <InfoRow label="Дата рождения" value={profile.birthDate ? new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${profile.birthDate}T00:00:00Z`)) : null} />
              <InfoRow label="О себе" value={profile.bio} />
              {!profile.city && !profile.birthDate && !profile.bio && <p className="muted empty-about">Информация пока не добавлена.</p>}
              <ErrorNotice>{error}</ErrorNotice>
              {success && <div className="notice notice-success">{success}</div>}
            </div>
          )}
        </div>
      </section>
      <PostFeed key={`profile-${targetId}`} userId={targetId} />
    </>
  );
}

function profileToForm(profile) {
  return {
    firstName: profile?.firstName || '',
    lastName: profile?.lastName || '',
    city: profile?.city || '',
    bio: profile?.bio || '',
    birthDate: profile?.birthDate || '',
  };
}

function InfoRow({ label, value }) {
  if (!value) return null;
  return <div className="info-row"><span>{label}</span><strong>{value}</strong></div>;
}

function SearchPage() {
  const location = useLocation();
  const queryFromUrl = new URLSearchParams(location.search).get('q') || '';
  const [query, setQuery] = useState(queryFromUrl);
  const [people, setPeople] = useState([]);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => setQuery(queryFromUrl), [queryFromUrl]);
  useEffect(() => {
    if (!queryFromUrl.trim()) {
      setPeople([]);
      setSearched(false);
      return;
    }
    search(queryFromUrl);
  }, [queryFromUrl]);

  async function search(term = query) {
    setError('');
    setSearched(true);
    try {
      const { data } = await api.get('/users/search', { params: { q: term.trim() } });
      setPeople(data);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function sendRequest(personId) {
    setBusyId(personId);
    setError('');
    try {
      await api.post(`/friends/${personId}`);
      setPeople((current) => current.filter((person) => person.id !== personId));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeading title="Поиск людей" subtitle="Найдите знакомых по имени или фамилии." />
      <form className="panel search-panel" onSubmit={(event) => { event.preventDefault(); search(); }}>
        <div className="search-input-wrap"><Search size={20} /><input autoFocus aria-label="Поиск по имени" placeholder="Введите имя или фамилию…" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        <button className="button button-primary">Найти</button>
      </form>
      <ErrorNotice>{error}</ErrorNotice>
      {searched && <section className="panel people-panel">
        <div className="list-heading"><h2>Результаты поиска</h2><span>{people.length}</span></div>
        {people.length ? people.map((person) => (
          <div className="person-row" key={person.id}>
            <Link to={`/users/${person.id}`} className="person-main"><Avatar user={person} /><span><strong>{person.firstName} {person.lastName}</strong><small>{person.city || 'Пользователь NeVK'}</small></span></Link>
            <button className="button button-soft" disabled={busyId === person.id} onClick={() => sendRequest(person.id)}><UserRoundPlus size={17} /> {busyId === person.id ? 'Отправляем…' : 'Добавить'}</button>
          </div>
        )) : <div className="empty-list"><Users size={22} /><p>Никого не удалось найти.</p><span>Попробуйте изменить запрос.</span></div>}
      </section>}
    </>
  );
}

const friendTabs = [
  { id: 'friends', label: 'Мои друзья' },
  { id: 'incoming', label: 'Входящие' },
  { id: 'outgoing', label: 'Исходящие' },
];

function FriendsPage() {
  const [tab, setTab] = useState('friends');
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState('');
  const [people, setPeople] = useState([]);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (tab === 'find') return;
    let active = true;
    setError('');
    api.get('/friends', { params: { type: tab } })
      .then(({ data }) => { if (active) setRows(data); })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); });
    return () => { active = false; };
  }, [tab, refresh]);

  useEffect(() => {
    if (tab !== 'find') return;
    let active = true;
    api.get('/users/search', { params: { q: query } })
      .then(({ data }) => { if (active) setPeople(data); })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)); });
    return () => { active = false; };
  }, [tab, query]);

  async function removeRelationship(row) {
    setBusyId(row.relationshipId);
    setError('');
    try {
      await api.delete(`/friends/${row.relationshipId}`);
      setRefresh((value) => value + 1);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyId(null);
    }
  }

  async function acceptRequest(row) {
    setBusyId(row.relationshipId);
    setError('');
    try {
      await api.patch(`/friends/${row.relationshipId}/accept`);
      setRefresh((value) => value + 1);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyId(null);
    }
  }

  async function sendRequest(person) {
    setBusyId(person.id);
    setError('');
    try {
      await api.post(`/friends/${person.id}`);
      setPeople((current) => current.filter((item) => item.id !== person.id));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setBusyId(null);
    }
  }

  const title = tab === 'friends' ? 'Мои друзья' : tab === 'incoming' ? 'Входящие заявки' : tab === 'outgoing' ? 'Исходящие заявки' : 'Поиск людей';
  return (
    <>
      <PageHeading title="Друзья" subtitle="Находите людей и общайтесь с друзьями." />
      <div className="panel friend-tabs" role="tablist">
        {friendTabs.map((item) => <button key={item.id} role="tab" aria-selected={tab === item.id} className={tab === item.id ? 'selected' : ''} onClick={() => setTab(item.id)}>{item.label}</button>)}
        <button role="tab" aria-selected={tab === 'find'} className={tab === 'find' ? 'selected' : ''} onClick={() => setTab('find')}><UserRoundPlus size={16} /> Найти людей</button>
      </div>
      {tab === 'find' ? (
        <div className="panel friends-search">
          <h2>Поиск пользователей</h2>
          <div className="search-input-wrap"><Search size={19} /><input aria-label="Поиск пользователей" placeholder="Введите имя или фамилию…" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
          <ErrorNotice>{error}</ErrorNotice>
          {people.map((person) => <div className="person-row" key={person.id}>
            <Link to={`/users/${person.id}`} className="person-main"><Avatar user={person} /><span><strong>{person.firstName} {person.lastName}</strong><small>{person.city || 'Пользователь NeVK'}</small></span></Link>
            <button className="button button-soft" disabled={busyId === person.id} onClick={() => sendRequest(person)}><UserRoundPlus size={17} /> Добавить</button>
          </div>)}
          {!people.length && <div className="empty-list"><Users size={22} /><p>Пользователи не найдены.</p><span>Введите имя или фамилию для поиска.</span></div>}
        </div>
      ) : (
        <section className="panel people-panel">
          <div className="list-heading"><h2>{title}</h2><span>{rows.length}</span></div>
          <ErrorNotice>{error}</ErrorNotice>
          {rows.length ? rows.map((row) => (
            <div className="person-row" key={row.relationshipId}>
                <Link to={`/users/${row.user.id}`} className="person-main"><Avatar user={row.user} /><span><strong>{row.user.firstName} {row.user.lastName}</strong><small>{row.user.city || (row.status === 'ACCEPTED' ? 'Друг' : 'Заявка отправлена')}</small></span></Link>
              <div className="person-actions">
                {tab === 'incoming' && <button className="button button-primary" disabled={busyId === row.relationshipId} onClick={() => acceptRequest(row)}><Check size={17} /> Принять</button>}
                <button className={`button ${tab === 'friends' ? 'button-plain' : 'button-soft'}`} disabled={busyId === row.relationshipId} onClick={() => removeRelationship(row)}>{tab === 'friends' ? 'Удалить' : tab === 'incoming' ? 'Отклонить' : 'Отменить'}</button>
              </div>
            </div>
          )) : <div className="empty-list"><Users size={22} /><p>{tab === 'friends' ? 'Список друзей пока пуст.' : tab === 'incoming' ? 'Новых заявок нет.' : 'Нет отправленных заявок.'}</p><Link to="/search">Найти людей</Link></div>}
        </section>
      )}
    </>
  );
}

function NotFound() {
  return <div className="panel empty-state"><h2>Страница не найдена</h2><p className="muted">Возможно, она была перемещена.</p><Link className="button button-primary" to="/feed">Вернуться к новостям</Link></div>;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('nevk-token')));
  const navigate = useNavigate();
  const authValue = useMemo(() => ({
    user,
    loading,
    signIn(session) {
      localStorage.setItem('nevk-token', session.token);
      setUser(session.user);
    },
    updateUser(updated) {
      setUser(updated);
    },
    signOut() {
      localStorage.removeItem('nevk-token');
      setUser(null);
      navigate('/login', { replace: true });
    },
  }), [user, loading, navigate]);

  useEffect(() => {
    if (!localStorage.getItem('nevk-token')) {
      setLoading(false);
      return;
    }
    api.get('/users/me').then(({ data }) => setUser(data))
      .catch(() => {
        localStorage.removeItem('nevk-token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  return (
    <AuthContext.Provider value={authValue}>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/feed" replace /> : <AuthPage mode="login" />} />
        <Route path="/register" element={user ? <Navigate to="/feed" replace /> : <AuthPage mode="register" />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route index element={<Navigate to="/feed" replace />} />
            <Route path="/feed" element={<FeedPage />} />
            <Route path="/profile" element={<ProfilePage own />} />
            <Route path="/users/:userId" element={<ProfilePage />} />
            <Route path="/friends" element={<FriendsPage />} />
            <Route path="/search" element={<SearchPage />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthContext.Provider>
  );
}
