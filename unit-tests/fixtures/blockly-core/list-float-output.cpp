#include <charconv>
#include <cmath>
#include <iostream>
#include <string>
#include <vector>

using namespace std;

int main() {
    const auto& sarasas = (vector<double>{1.25, 2.5});
    cout << "[";
    for (int i = 0; i < sarasas.size(); ++i) {
        if (i > 0) cout << ", ";
        char simboliu_buferis[128];
        const auto konvertavimo_rezultatas = to_chars(simboliu_buferis, simboliu_buferis + sizeof(simboliu_buferis), sarasas[i]);
        string skaiciaus_tekstas(simboliu_buferis, konvertavimo_rezultatas.ptr);
        if (isfinite(sarasas[i]) && skaiciaus_tekstas.find_first_of(".eE") == string::npos) skaiciaus_tekstas += ".0";
        cout << skaiciaus_tekstas;
    }
    cout << "]" << "\n";
    return 0;
}
