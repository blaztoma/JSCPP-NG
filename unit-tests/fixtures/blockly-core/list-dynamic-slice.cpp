#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    vector<int> a = {3, 1, 3, 2};
    int n = -2;
    int indeksas = n;
    if (indeksas < 0) indeksas += (int) a.size();
    indeksas = clamp<int>(indeksas, 0, (int) a.size());
    int indeksas_2 = (int) a.size();
    if (indeksas_2 < 0) indeksas_2 += (int) a.size();
    indeksas_2 = clamp<int>(indeksas_2, 0, (int) a.size());
    const auto& sarasas = (vector<int>(a.begin() + indeksas, a.begin() + max(indeksas, indeksas_2)));
    cout << "[";
    for (int i = 0; i < sarasas.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << sarasas[i];
    }
    cout << "]" << "\n";
    return 0;
}
