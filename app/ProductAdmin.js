import { useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import API_BASE_URL from '../constants/API';

export default function ProductAdmin() {
    const [products, setProducts] = useState([]);
    const [editingProduct, setEditingProduct] = useState(null);
    const [addingProduct, setAddingProduct] = useState(false);
    const [newProduct, setNewProduct] = useState({
        name: '',
        type: 'available',
        price: 0,
        brand: '',
        stock: 0,
        description: '',
        images: [],
    });

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/products`);
            if (!res.ok) {
                throw new Error('Lỗi khi tải danh sách');
            }
            const data = await res.json();
            setProducts(Array.isArray(data) ? data : []);
        } catch (err) {
            Alert.alert('Lỗi', 'Không thể tải sản phẩm: ' + err.message);
            setProducts([]);
        }
    };

    const handleDelete = async (id) => {
        Alert.alert('Xác nhận', 'Bạn có chắc muốn xóa sản phẩm này?', [
            { text: 'Hủy', style: 'cancel' },
            {
                text: 'Xóa',
                style: 'destructive',
                onPress: async () => {
                    try {
                        const response = await fetch(`${API_BASE_URL}/products/${id}`, { method: 'DELETE' });
                        if (!response.ok) {
                            throw new Error('Xóa thất bại');
                        }
                        Alert.alert('Thành công', 'Đã xóa sản phẩm');
                        fetchProducts();
                    } catch (err) {
                        Alert.alert('Lỗi', 'Không thể xóa sản phẩm: ' + err.message);
                    }
                }
            }
        ]);
    };

    const handleSave = async () => {
        try {
            if (!editingProduct.name.trim()) {
                Alert.alert('Lỗi', 'Vui lòng nhập tên sản phẩm');
                return;
            }
            if (editingProduct.price <= 0) {
                Alert.alert('Lỗi', 'Giá phải lớn hơn 0');
                return;
            }
            if (editingProduct.stock < 0) {
                Alert.alert('Lỗi', 'Tồn kho không được âm');
                return;
            }

            const response = await fetch(`${API_BASE_URL}/products/${editingProduct._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editingProduct),
            });

            if (!response.ok) {
                throw new Error('Cập nhật thất bại');
            }

            setEditingProduct(null);
            fetchProducts();
            Alert.alert('Thành công', 'Đã cập nhật sản phẩm');
        } catch (err) {
            Alert.alert('Lỗi', 'Không thể cập nhật sản phẩm: ' + err.message);
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.itemBox}>
            {editingProduct?._id === item._id ? (
                <>
                    <TextInput
                        value={editingProduct.name}
                        onChangeText={(text) => setEditingProduct({ ...editingProduct, name: text })}
                        style={styles.input}
                        placeholder="Tên sản phẩm"
                    />
                    <TextInput
                        value={String(editingProduct.price)}
                        onChangeText={(text) => setEditingProduct({ ...editingProduct, price: Number(text) })}
                        style={styles.input}
                        keyboardType="numeric"
                        placeholder="Giá"
                    />

                    <TextInput
                        value={editingProduct.brand || ''}
                        onChangeText={(text) => setEditingProduct({ ...editingProduct, brand: text })}
                        style={styles.input}
                        placeholder="Thương hiệu"
                    />
                    <TextInput
                        value={String(editingProduct.stock || 0)}
                        onChangeText={(text) => setEditingProduct({ ...editingProduct, stock: Number(text) })}
                        style={styles.input}
                        keyboardType="numeric"
                        placeholder="Tồn kho"
                    />
                    <TextInput
                        value={editingProduct.description || ''}
                        onChangeText={(text) => setEditingProduct({ ...editingProduct, description: text })}
                        style={[styles.input, { minHeight: 80 }]}
                        multiline
                        textAlignVertical="top"
                        placeholder="Mô tả sản phẩm"
                    />
                    {/* Image URL inputs when editing */}
                    {[0, 1, 2, 3].map(i => (
                        <View key={i} style={{ marginBottom: 8 }}>
                            <TextInput
                                placeholder={`Ảnh ${i + 1} - URL`}
                                value={editingProduct.images?.[i] || ''}
                                onChangeText={(text) => {
                                    const updated = [...(editingProduct.images || [])];
                                    updated[i] = text;
                                    setEditingProduct({ ...editingProduct, images: updated });
                                }}
                                style={styles.input}
                            />
                            {(editingProduct.images && editingProduct.images[i]) ? (
                                <Image source={{ uri: editingProduct.images[i] }} style={styles.thumb} />
                            ) : null}
                        </View>
                    ))}

                    <View style={styles.row}>
                        <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
                            <Text style={{ color: '#fff' }}>Lưu</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setEditingProduct(null)} style={styles.cancelBtn}>
                            <Text>Hủy</Text>
                        </TouchableOpacity>
                    </View>
                </>
            ) : (
                <>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        {item.images && item.images[0] ? (
                            <Image source={{ uri: item.images[0] }} style={styles.thumb} />
                        ) : (
                            <View style={[styles.thumb, { backgroundColor: '#eee', justifyContent: 'center', alignItems: 'center' }]}>
                                <Text style={{ color: '#999' }}>No image</Text>
                            </View>
                        )}
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={styles.name}>{item.name}</Text>
                            <Text style={styles.price}>{Number(item.price || 0).toLocaleString()} đ</Text>
                        </View>
                    </View>
                    <View style={styles.row}>
                        <TouchableOpacity onPress={() => setEditingProduct(item)} style={styles.editBtn}>
                            <Text style={{ color: '#1976d2' }}>Sửa</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => handleDelete(item._id)} style={styles.deleteBtn}>
                            <Text style={{ color: '#e53935' }}>Xóa</Text>
                        </TouchableOpacity>
                    </View>
                </>
            )}
        </View>
    );

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Quản lý sản phẩm</Text>
            <TouchableOpacity
                style={{
                    backgroundColor: '#1976d2',
                    padding: 10,
                    borderRadius: 6,
                    marginBottom: 16,
                    alignItems: 'center',
                }}
                onPress={() => setAddingProduct(true)}
            >
                <Text style={{ color: '#fff', fontWeight: 'bold' }}>+ Thêm sản phẩm</Text>
            </TouchableOpacity>
            {addingProduct && (
                <View style={styles.itemBox}>
                    <TextInput
                        placeholder="Tên sản phẩm"
                        value={newProduct.name}
                        onChangeText={(text) => setNewProduct({ ...newProduct, name: text })}
                        style={styles.input}
                    />
                    <TextInput
                        placeholder="Loại (available hoặc preorder)"
                        value={newProduct.type}
                        onChangeText={(text) => setNewProduct({ ...newProduct, type: text })}
                        style={styles.input}
                    />
                    <TextInput
                        placeholder="Giá"
                        value={String(newProduct.price)}
                        onChangeText={(text) => setNewProduct({ ...newProduct, price: Number(text) })}
                        style={styles.input}
                        keyboardType="numeric"
                    />

                    <TextInput
                        placeholder="Thương hiệu"
                        value={newProduct.brand}
                        onChangeText={(text) => setNewProduct({ ...newProduct, brand: text })}
                        style={styles.input}
                    />
                    <TextInput
                        placeholder="Tồn kho"
                        value={String(newProduct.stock)}
                        onChangeText={(text) => setNewProduct({ ...newProduct, stock: Number(text) })}
                        style={styles.input}
                        keyboardType="numeric"
                    />
                    <TextInput
                        placeholder="Mô tả sản phẩm"
                        value={newProduct.description}
                        onChangeText={(text) => setNewProduct({ ...newProduct, description: text })}
                        style={[styles.input, { minHeight: 80 }]}
                        multiline
                        textAlignVertical="top"
                    />

                    {/* Nhập 4 ảnh */}
                    {[0, 1, 2, 3].map((i) => (
                        <TextInput
                            key={i}
                            placeholder={`Ảnh ${i + 1} - URL`}
                            value={newProduct.images?.[i] || ''}
                            onChangeText={(text) => {
                                const updatedImages = [...(newProduct.images || [])];
                                updatedImages[i] = text;
                                setNewProduct({ ...newProduct, images: updatedImages });
                            }}
                            style={styles.input}
                        />
                    ))}

                    <View style={styles.row}>
                        <TouchableOpacity
                            onPress={async () => {
                                // Kiểm tra các trường bắt buộc
                                if (!newProduct.name.trim()) {
                                    Alert.alert('Lỗi', 'Vui lòng nhập tên sản phẩm');
                                    return;
                                }
                                if (!['available', 'preorder'].includes(newProduct.type)) {
                                    Alert.alert('Lỗi', 'Loại sản phẩm phải là "available" hoặc "preorder"');
                                    return;
                                }
                                if (newProduct.price <= 0 || Number.isNaN(newProduct.price)) {
                                    Alert.alert('Lỗi', 'Giá phải lớn hơn 0');
                                    return;
                                }
                                if (newProduct.stock < 0 || Number.isNaN(newProduct.stock)) {
                                    Alert.alert('Lỗi', 'Tồn kho không được âm');
                                    return;
                                }

                                const payload = {
                                    name: newProduct.name.trim(),
                                    type: newProduct.type,
                                    price: Number(newProduct.price),
                                    brand: newProduct.brand?.trim() || '',
                                    stock: Number(newProduct.stock),
                                    description: newProduct.description?.trim() || '',
                                    images: (newProduct.images || []).filter((url) => url?.trim()),
                                };

                                console.log('POST /products payload', payload);

                                try {
                                    const res = await fetch(`${API_BASE_URL}/products`, {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify(payload),
                                    });

                                    if (res.ok) {
                                        const data = await res.json();
                                        Alert.alert('Thành công', 'Đã thêm sản phẩm');
                                        setAddingProduct(false);
                                        setNewProduct({
                                            name: '',
                                            type: 'available',
                                            price: 0,
                                            brand: '',
                                            stock: 0,
                                            description: '',
                                            images: [],
                                        });
                                        fetchProducts();
                                        console.log('Created product', data);
                                    } else {
                                        const errorBody = await res.text();
                                        console.error('Failed to create product:', res.status, errorBody);
                                        Alert.alert('Lỗi', 'Không thể thêm sản phẩm: ' + res.status + ' ' + errorBody);
                                    }
                                } catch (err) {
                                    console.error('Error while creating product:', err);
                                    Alert.alert('Lỗi', 'Không thể thêm sản phẩm: ' + err.message);
                                }
                            }}
                            style={styles.saveBtn}
                        >
                            <Text style={{ color: '#fff' }}>Lưu</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setAddingProduct(false)} style={styles.cancelBtn}>
                            <Text>Hủy</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            <FlatList
                data={products}
                keyExtractor={(item) => item._id}
                renderItem={renderItem}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, backgroundColor: '#fff' },
    title: { fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
    itemBox: {
        backgroundColor: '#f9f9f9',
        padding: 12,
        borderRadius: 8,
        marginBottom: 12,
    },
    name: { fontSize: 16, fontWeight: 'bold' },
    price: { marginBottom: 8 },
    row: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 },
    editBtn: { marginRight: 12 },
    deleteBtn: {},
    saveBtn: {
        backgroundColor: '#1976d2',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
        marginRight: 12,
    },
    cancelBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
        backgroundColor: '#eee',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 6,
        padding: 8,
        marginBottom: 8,
    },
    thumb: {
        width: 80,
        height: 80,
        borderRadius: 8,
        resizeMode: 'cover'
    },
});
