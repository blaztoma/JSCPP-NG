#include <iostream>
#include <sstream>
#include <iomanip>
using namespace std;

int main(){ostringstream s;s<<fixed<<setprecision(2)<<2.5;cout<<s.str();return 0;}
