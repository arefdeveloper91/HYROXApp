
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';

import { useAthlete } from '../context/AthleteContext';

export default function RegisterScreen({ navigation }: any) {
  const { registerAthlete } = useAthlete();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [category, setCategory] = useState('OPEN');
  const [saving, setSaving] = useState(false);

  async function handleRegister() {
    if (
      !name.trim() ||
      !email.trim() ||
      !password ||
      !weight.trim() ||
      !height.trim()
    ) {
      Alert.alert(
        'Missing information',
        'Please fill in all fields.'
      );
      return;
    }

    if (!email.includes('@')) {
      Alert.alert(
        'Invalid email',
        'Please enter a valid email address.'
      );
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        'Weak password',
        'Password must have at least 6 characters.'
      );
      return;
    }

    const weightNumber = Number(weight.replace(',', '.'));
    const heightNumber = Number(height.replace(',', '.'));

    if (
      !Number.isFinite(weightNumber) ||
      weightNumber <= 0 ||
      weightNumber > 500
    ) {
      Alert.alert(
        'Invalid weight',
        'Enter a valid weight in kg.'
      );
      return;
    }

    if (
      !Number.isFinite(heightNumber) ||
      heightNumber <= 0 ||
      heightNumber > 300
    ) {
      Alert.alert(
        'Invalid height',
        'Enter a valid height in cm.'
      );
      return;
    }

    setSaving(true);

    try {
      const result = await registerAthlete(
        {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          weight: weightNumber.toString(),
          height: heightNumber.toString(),
          category,
        },
        password
      );

      if (result.needsEmailConfirmation) {
        Alert.alert(
          'Confirm your email',
          'Your account has been created. Please check your email and confirm your address before logging in.',
          [
            {
              text: 'Continue',
              onPress: () => navigation.navigate('Login'),
            },
          ]
        );

        return;
      }

      Alert.alert(
        'Registration complete!',
        'Your HYROX+ athlete account has been created.',
        [
          {
            text: 'Continue',
            onPress: () => navigation.navigate('Profile'),
          },
        ]
      );
    } catch (error: any) {
      console.error('Registration error:', error);

      Alert.alert(
        'Registration error',
        error?.message ||
          'Could not create your account. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.logo}>
        HYROX<Text style={styles.purple}>+</Text>
      </Text>

      <Text style={styles.title}>CREATE YOUR PROFILE</Text>

      <Text style={styles.subtitle}>
        Become part of the HYROX+ athlete community.
      </Text>

      <Text style={styles.label}>FULL NAME</Text>
      <TextInput
        style={styles.input}
        placeholder="Your full name"
        placeholderTextColor="#777783"
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
      />

      <Text style={styles.label}>EMAIL</Text>
      <TextInput
        style={styles.input}
        placeholder="your@email.com"
        placeholderTextColor="#777783"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Text style={styles.label}>PASSWORD</Text>
      <TextInput
        style={styles.input}
        placeholder="Minimum 6 characters"
        placeholderTextColor="#777783"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Text style={styles.label}>WEIGHT (KG)</Text>
      <TextInput
        style={styles.input}
        placeholder="Example: 80"
        placeholderTextColor="#777783"
        value={weight}
        onChangeText={setWeight}
        keyboardType="decimal-pad"
      />

      <Text style={styles.label}>HEIGHT (CM)</Text>
      <TextInput
        style={styles.input}
        placeholder="Example: 175"
        placeholderTextColor="#777783"
        value={height}
        onChangeText={setHeight}
        keyboardType="decimal-pad"
      />

      <Text style={styles.label}>HYROX CATEGORY</Text>

      <View style={styles.categoryContainer}>
        {['OPEN', 'PRO'].map((item) => (
          <TouchableOpacity
            key={item}
            style={[
              styles.categoryButton,
              category === item && styles.categorySelected,
            ]}
            onPress={() => setCategory(item)}
          >
            <Text
              style={[
                styles.categoryText,
                category === item && styles.categoryTextSelected,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[
          styles.submitButton,
          saving && styles.disabledButton,
        ]}
        onPress={handleRegister}
        disabled={saving}
      >
        <Text style={styles.submitText}>
          {saving ? 'CREATING ACCOUNT...' : 'CREATE ATHLETE PROFILE'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={styles.loginText}>
          ALREADY HAVE AN ACCOUNT? LOGIN
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090D',
  },
  content: {
    padding: 24,
    paddingTop: 45,
    paddingBottom: 50,
  },
  logo: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '900',
    marginBottom: 35,
  },
  purple: {
    color: '#A78BFA',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '900',
  },
  subtitle: {
    color: '#9999A5',
    fontSize: 14,
    marginTop: 10,
    marginBottom: 30,
  },
  label: {
    color: '#A78BFA',
    fontSize: 11,
    fontWeight: '900',
    marginBottom: 9,
    marginTop: 18,
  },
  input: {
    backgroundColor: '#191923',
    borderWidth: 1,
    borderColor: '#292936',
    borderRadius: 12,
    padding: 16,
    color: '#FFFFFF',
    fontSize: 15,
  },
  categoryContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  categoryButton: {
    flex: 1,
    padding: 17,
    borderRadius: 12,
    backgroundColor: '#191923',
    borderWidth: 1,
    borderColor: '#292936',
    alignItems: 'center',
  },
  categorySelected: {
    backgroundColor: '#30234A',
    borderColor: '#A78BFA',
  },
  categoryText: {
    color: '#9999A5',
    fontWeight: '900',
  },
  categoryTextSelected: {
    color: '#FFFFFF',
  },
  submitButton: {
    backgroundColor: '#8B5CF6',
    padding: 19,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 35,
  },
  disabledButton: {
    opacity: 0.6,
  },
  submitText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
  },
  loginText: {
    color: '#A78BFA',
    textAlign: 'center',
    marginTop: 25,
    fontSize: 11,
    fontWeight: '900',
  },
});
