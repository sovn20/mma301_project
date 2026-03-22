import { useLocalSearchParams, useRouter } from 'expo-router';
import { useContext } from 'react';
import { Alert, Button, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import API_BASE_URL from '../constants/API';
import { CartContext } from '../context/CartContext';

export default function QRPayment() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { setItems } = useContext(CartContext);

  let address = {
    recipient: '',
    phone: '',
    street: '',
    city: '',
    district: ''
  };
  let rawItems = [];
  let items = [];
  let userId = '';
  let username = '';
  let deliveryId = '';

  try {
    address = JSON.parse(params.address || '{}');
    rawItems = JSON.parse(params.items || '[]');
    userId = params.userId || '';
    username = params.username || '';
    deliveryId = params.deliveryId || '';
  } catch (error) {
    console.warn('Lỗi khi parse dữ liệu từ Checkout:', error);
  }

  // Xử lý lại dữ liệu items
  items = rawItems.map(item => {
    const product = item.product || {};
    let price = product.price || item.price || 0;
    const name = product.name || item.name || 'Sản phẩm';
    const quantity = item.qty || item.quantity || 1;

    return {
      productId: product._id || product.id || item.productId,
      name,
      price,
      quantity,
      type: product.type || item.type || ''
    };
  });

  const handleOK = async () => {
    try {
      // 1. Xác nhận thanh toán thành công (tuỳ chọn gọi API ngoài nếu cần)
      // Hiện tại, đơn hàng đã được tạo ở Checkout.js, chỉ cần xác nhận

      // 2. Cập nhật trạng thái delivery thành "paid"
      if (deliveryId) {
        await fetch(`${API_BASE_URL}/deliveries/${deliveryId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'paid' })
        }).catch(() => { }); // Nếu lỗi, vẫn tiếp tục
      }

      // 3. Xóa giỏ hàng
      setItems([]);

      // 4. Thông báo thành công
      Alert.alert('Thành công', 'Đơn hàng đã được thanh toán!', [
        {
          text: 'OK',
          onPress: () => {
            // 5. Quay về trang home
            router.replace('/homegoc');
          }
        }
      ]);
    } catch (error) {
      console.error('❌ Lỗi thanh toán:', error);
      Alert.alert('Lỗi', 'Không thể xác nhận thanh toán.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>✅ Thông tin đơn hàng</Text>

      <View style={styles.addressBox}>
        <Text style={styles.label}>📍 Địa chỉ giao hàng:</Text>
        <Text>👤 {address.recipient}</Text>
        <Text>📞 {address.phone}</Text>
        <Text>🏠 {address.street}</Text>
        <Text>   {address.district}, {address.city}</Text>
      </View>

      <View style={styles.itemsBox}>
        <Text style={styles.label}>📦 Chi tiết sản phẩm:</Text>
        {items.map((item, idx) => (
          <Text key={idx} style={styles.item}>
            • {item.name} x{item.quantity} = {(item.price * item.quantity).toLocaleString('vi-VN')} đ
          </Text>
        ))}
        <Text style={styles.total}>
          💰 Tổng cộng: {items.reduce((sum, item) => sum + item.price * item.quantity, 0).toLocaleString('vi-VN')} đ
        </Text>
      </View>

      <View style={styles.qrBox}>
        <Text style={styles.qrTitle}>📱 Mã QR thanh toán:</Text>
        <Image source={require('../assets/qr.png')} style={styles.qrImage} />
      </View>

      <Text style={styles.confirm}>✨ Hãy quét mã QR để thanh toán, sau đó nhấn 'OK' để xác nhận.</Text>
      <Button title="✓ Xác nhận thanh toán" onPress={handleOK} color="#4CAF50" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#2e7d32',
  },
  addressBox: {
    width: '100%',
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#e8f5e9',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 8,
  },
  itemsBox: {
    width: '100%',
    marginBottom: 20,
    padding: 12,
    backgroundColor: '#f1f1f1',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ff9800',
  },
  item: {
    fontSize: 15,
    marginVertical: 4,
    color: '#333',
  },
  total: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    color: '#d32f2f',
  },
  qrBox: {
    width: 240,
    height: 240,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    marginBottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ddd',
  },
  qrTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  qrImage: {
    width: 220,
    height: 220,
    resizeMode: 'contain',
  },
  confirm: {
    fontSize: 15,
    marginBottom: 20,
    textAlign: 'center',
    color: '#557a55',
    fontStyle: 'italic',
  },
});
