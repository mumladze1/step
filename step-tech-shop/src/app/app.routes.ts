import { Routes } from '@angular/router';
import { ShellComponent } from './layout/shell.component';
import { HomeComponent } from './pages/home.component';
import { ShopComponent } from './pages/shop.component';
import { ProductDetailComponent } from './pages/product-detail.component';
import { CartComponent } from './pages/cart.component';
import { CheckoutComponent } from './pages/checkout.component';
import { OrdersComponent, OrderSuccessComponent } from './pages/orders.component';
import { WishlistComponent } from './pages/wishlist.component';
import { NotFoundComponent } from './pages/not-found.component';
import { AuthComponent } from './pages/auth.component';

export const routes: Routes = [
  {
    path: '', component: ShellComponent, children: [
      { path: '', component: HomeComponent, title: 'STEP TECH' },
      { path: 'shop', component: ShopComponent, title: 'Shop · STEP TECH' },
      { path: 'product/:id', component: ProductDetailComponent, title: 'Product · STEP TECH' },
      { path: 'cart', component: CartComponent, title: 'Cart · STEP TECH' },
      { path: 'checkout', component: CheckoutComponent, title: 'Checkout · STEP TECH' },
      { path: 'order-success/:id', component: OrderSuccessComponent, title: 'Order confirmed · STEP TECH' },
      { path: 'orders', component: OrdersComponent, title: 'My Orders · STEP TECH' },
      { path: 'wishlist', component: WishlistComponent, title: 'Wishlist · STEP TECH' },
      { path: '404', component: NotFoundComponent, title: 'Not found · STEP TECH' },
    ],
  },
  { path: 'login', component: AuthComponent, data: { mode: 'login' }, title: 'Sign In · STEP TECH' },
  { path: 'register', component: AuthComponent, data: { mode: 'register' }, title: 'Create Account · STEP TECH' },
  { path: '**', redirectTo: '404' },
];
