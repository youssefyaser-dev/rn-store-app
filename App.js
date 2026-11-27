import React, { useState } from 'react';
import {
  SafeAreaView, View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { StripeProvider, CardField, useConfirmPayment } from '@stripe/stripe-react-native';
import { PRODUCTS, money } from './products';
import { addItem, changeQty, total, count } from './cart';
import { createPaymentIntent } from './api';

// Stripe TEST publishable key (pk_test_...). Never put a secret key in the app.
const PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || 'pk_test_replace_me';

function Shop({ cart, onAdd, onOpenCart }) {
  return (
    <View style={{ flex: 1 }}>
      <View style={s.header}>
        <Text style={s.title}>RN Store</Text>
        <TouchableOpacity onPress={onOpenCart}>
          <Text style={s.cartLink}>Cart ({count(cart)})</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={PRODUCTS}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: 12 }}
        renderItem={({ item }) => (
          <View style={s.card}>
            <View style={[s.swatch, { backgroundColor: item.color }]} />
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{item.name}</Text>
              <Text style={s.desc}>{item.desc}</Text>
              <Text style={s.price}>{money(item.price)}</Text>
            </View>
            <TouchableOpacity style={s.btn} onPress={() => onAdd(item)}>
              <Text style={s.btnText}>Add</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

function Cart({ cart, onQty, onBack, onCheckout }) {
  return (
    <View style={{ flex: 1 }}>
      <View style={s.header}>
        <TouchableOpacity onPress={onBack}><Text style={s.cartLink}>Back</Text></TouchableOpacity>
        <Text style={s.title}>Your cart</Text>
        <View style={{ width: 40 }} />
      </View>
      <FlatList
        data={cart}
        keyExtractor={(l) => l.id}
        contentContainerStyle={{ padding: 12 }}
        ListEmptyComponent={<Text style={s.empty}>Cart is empty.</Text>}
        renderItem={({ item }) => (
          <View style={s.line}>
            <Text style={[s.name, { flex: 1 }]}>{item.name}</Text>
            <TouchableOpacity onPress={() => onQty(item.id, -1)}><Text style={s.qtyBtn}>-</Text></TouchableOpacity>
            <Text style={s.qty}>{item.qty}</Text>
            <TouchableOpacity onPress={() => onQty(item.id, 1)}><Text style={s.qtyBtn}>+</Text></TouchableOpacity>
            <Text style={s.lineTotal}>{money(item.price * item.qty)}</Text>
          </View>
        )}
      />
      <View style={s.footer}>
        <Text style={s.total}>Total {money(total(cart))}</Text>
        <TouchableOpacity
          style={[s.btn, !cart.length && { opacity: 0.4 }]}
          disabled={!cart.length}
          onPress={onCheckout}
        >
          <Text style={s.btnText}>Checkout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Checkout({ cart, onBack, onPaid }) {
  const { confirmPayment } = useConfirmPayment();
  const [busy, setBusy] = useState(false);
  const [cardOk, setCardOk] = useState(false);

  const pay = async () => {
    setBusy(true);
    try {
      // 1. The server prices the order itself and creates the PaymentIntent.
      const { clientSecret, demo } = await createPaymentIntent(cart);
      if (demo) {
        // No Stripe key on the server: skip the card step so the flow can still be demoed.
        onPaid('demo-' + Date.now());
        return;
      }
      // 2. The card details go straight to Stripe, never through our server.
      const { paymentIntent, error } = await confirmPayment(clientSecret, { paymentMethodType: 'Card' });
      if (error) Alert.alert('Payment failed', error.message);
      else onPaid(paymentIntent.id);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={s.header}>
        <TouchableOpacity onPress={onBack}><Text style={s.cartLink}>Back</Text></TouchableOpacity>
        <Text style={s.title}>Checkout</Text>
        <View style={{ width: 40 }} />
      </View>
      <View style={{ padding: 16 }}>
        <Text style={s.total}>Pay {money(total(cart))}</Text>
        <Text style={s.desc}>Test mode. Use card 4242 4242 4242 4242, any future date, any CVC.</Text>
        <CardField
          postalCodeEnabled={false}
          style={{ height: 50, marginVertical: 16 }}
          onCardChange={(d) => setCardOk(!!d.complete)}
        />
        <TouchableOpacity style={[s.btn, (!cardOk || busy) && { opacity: 0.4 }]} disabled={busy} onPress={pay}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Pay now</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Done({ id, onHome }) {
  return (
    <View style={[s.center, { flex: 1 }]}>
      <Text style={s.title}>Payment received</Text>
      <Text style={s.desc}>Reference: {id}</Text>
      <TouchableOpacity style={[s.btn, { marginTop: 20 }]} onPress={onHome}>
        <Text style={s.btnText}>Back to shop</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function App() {
  const [screen, setScreen] = useState('shop');
  const [cart, setCart] = useState([]);
  const [ref, setRef] = useState('');

  return (
    <StripeProvider publishableKey={PUBLISHABLE_KEY}>
      <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
        <StatusBar style="dark" />
        {screen === 'shop' && (
          <Shop cart={cart} onAdd={(p) => setCart((c) => addItem(c, p))} onOpenCart={() => setScreen('cart')} />
        )}
        {screen === 'cart' && (
          <Cart
            cart={cart}
            onQty={(id, d) => setCart((c) => changeQty(c, id, d))}
            onBack={() => setScreen('shop')}
            onCheckout={() => setScreen('checkout')}
          />
        )}
        {screen === 'checkout' && (
          <Checkout
            cart={cart}
            onBack={() => setScreen('cart')}
            onPaid={(id) => { setRef(id); setCart([]); setScreen('done'); }}
          />
        )}
        {screen === 'done' && <Done id={ref} onHome={() => setScreen('shop')} />}
      </SafeAreaView>
    </StripeProvider>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderColor: '#eee' },
  title: { fontSize: 20, fontWeight: '700' },
  cartLink: { color: '#2563eb', fontSize: 16 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 12, marginBottom: 10, borderRadius: 10, backgroundColor: '#f8f8f8' },
  swatch: { width: 56, height: 56, borderRadius: 8, marginRight: 12 },
  name: { fontSize: 16, fontWeight: '600' },
  desc: { color: '#666', marginTop: 2 },
  price: { marginTop: 4, fontWeight: '700' },
  btn: { backgroundColor: '#111', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '600' },
  line: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderColor: '#eee' },
  qtyBtn: { fontSize: 22, paddingHorizontal: 12 },
  qty: { minWidth: 20, textAlign: 'center' },
  lineTotal: { width: 70, textAlign: 'right', fontWeight: '600' },
  footer: { padding: 16, borderTopWidth: 1, borderColor: '#eee', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  total: { fontSize: 18, fontWeight: '700' },
  empty: { textAlign: 'center', color: '#888', marginTop: 40 },
  center: { alignItems: 'center', justifyContent: 'center' },
});
