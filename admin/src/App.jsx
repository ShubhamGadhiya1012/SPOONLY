import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';

import Login from './pages/Login/Login';
import ForgotPassword from './pages/Login/ForgotPassword';
import ResetPassword from './pages/Login/ResetPassword';
import Dashboard from './pages/Dashboard/Dashboard';

import PagesList from './pages/Pages/PagesList';
import PageCreate from './pages/Pages/PageCreate';
import PageEdit from './pages/Pages/PageEdit';
import ProductList from './pages/Products/ProductList';
import ProductCreate from './pages/Products/ProductCreate';
import ProductEdit from './pages/Products/ProductEdit';
import CategoryList from './pages/Categories/CategoryList';
import CategoryCreate from './pages/Categories/CategoryCreate';
import CategoryEdit from './pages/Categories/CategoryEdit';
import BlogList from './pages/Blogs/BlogList';
import BlogCreate from './pages/Blogs/BlogCreate';
import BlogEdit from './pages/Blogs/BlogEdit';
import TestimonialList from './pages/Testimonials/TestimonialList';
import TestimonialCreate from './pages/Testimonials/TestimonialCreate';
import TestimonialEdit from './pages/Testimonials/TestimonialEdit';
import ItemDetailList from './pages/ItemDetails/ItemDetailList';
import ItemDetailCreate from './pages/ItemDetails/ItemDetailCreate';
import ItemDetailEdit from './pages/ItemDetails/ItemDetailEdit';
import CertificationList from './pages/Certifications/CertificationList';
import CertificationCreate from './pages/Certifications/CertificationCreate';
import CertificationEdit from './pages/Certifications/CertificationEdit';
import ContactList from './pages/Contacts/ContactList';
import ContactDetails from './pages/Contacts/ContactDetails';
import MediaLibrary from './pages/Media/MediaLibrary';
import MediaUpload from './pages/Media/MediaUpload';
import MenuList from './pages/Menus/MenuList';
import MenuCreate from './pages/Menus/MenuCreate';
import MenuEdit from './pages/Menus/MenuEdit';
import SEOSettings from './pages/SEO/SEOSettings';
import GeneralSettings from './pages/Settings/GeneralSettings';
import ContactSettings from './pages/Settings/ContactSettings';
import SocialSettings from './pages/Settings/SocialSettings';
import ThemeSettings from './pages/Settings/ThemeSettings';
import HomeSettings from './pages/Settings/HomeSettings';

export default function App() {
  return (
    <Routes>
      {/* public */}
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* protected */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/" element={<Dashboard />} />

          <Route path="/pages" element={<PagesList />} />
          <Route path="/pages/create" element={<PageCreate />} />
          <Route path="/pages/:id/edit" element={<PageEdit />} />

          <Route path="/products" element={<ProductList />} />
          <Route path="/products/create" element={<ProductCreate />} />
          <Route path="/products/:id/edit" element={<ProductEdit />} />

          <Route path="/categories" element={<CategoryList />} />
          <Route path="/categories/create" element={<CategoryCreate />} />
          <Route path="/categories/:id/edit" element={<CategoryEdit />} />

          <Route path="/blogs" element={<BlogList />} />
          <Route path="/blogs/create" element={<BlogCreate />} />
          <Route path="/blogs/:id/edit" element={<BlogEdit />} />

          <Route path="/testimonials" element={<TestimonialList />} />
          <Route path="/testimonials/create" element={<TestimonialCreate />} />
          <Route path="/testimonials/:id/edit" element={<TestimonialEdit />} />

          <Route path="/item-details" element={<ItemDetailList />} />
          <Route path="/item-details/create" element={<ItemDetailCreate />} />
          <Route path="/item-details/:id/edit" element={<ItemDetailEdit />} />
          <Route path="/certifications" element={<CertificationList />} />
          <Route path="/certifications/create" element={<CertificationCreate />} />
          <Route path="/certifications/:id/edit" element={<CertificationEdit />} />

          <Route path="/contacts" element={<ContactList />} />
          <Route path="/contacts/:id" element={<ContactDetails />} />

          <Route path="/media" element={<MediaLibrary />} />
          <Route path="/media/upload" element={<MediaUpload />} />

          <Route path="/menus" element={<MenuList />} />
          <Route path="/menus/create" element={<MenuCreate />} />
          <Route path="/menus/:id/edit" element={<MenuEdit />} />

          <Route path="/seo" element={<SEOSettings />} />
          <Route path="/settings/theme" element={<ThemeSettings />} />
          <Route path="/settings/home" element={<HomeSettings />} />
          <Route path="/settings/general" element={<GeneralSettings />} />
          <Route path="/settings/contact" element={<ContactSettings />} />
          <Route path="/settings/social" element={<SocialSettings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
